const {
  MercadoPagoConfig,
  Payment,
  PreApproval,
  PaymentRefund,
} = require("mercadopago");
const { enviarEmailSuscripcion } = require("../email/emailService.js");
const { pool } = require("../../database/db.config");
//test_user_1898662543850859181@testuser.com
const client = new MercadoPagoConfig({
  accessToken: process.env.TOKEN_MERCADOPAGO,
});
const preapprovalClient = new PreApproval(client);

const obtenerDatosEmail = async (suscripcionId) => {
  const { rows } = await pool.query(
    `SELECT s.nombre, s.email, s.calle, s.numero, s.ciudad, s.provincia,
            s.codigo_postal, s.talle,
            p.nombre AS producto, c.nombre AS color
     FROM suscripciones s
     JOIN productos p ON p.id = s.producto_id
     JOIN colores c ON c.id = s.color_id::int
     WHERE s.id = $1`,
    [suscripcionId],
  );
  return rows[0];
};

const webhookSuscripciones = async (req, res) => {
  const { type, data } = req.body;

  console.log("=== WEBHOOK SUSCRIPCIONES RECIBIDO ===");
  console.log(JSON.stringify(req.body, null, 2));

  const procesarReembolso = async (suscripcionId) => {
    const { rows } = await pool.query(
      `SELECT pagos_realizados FROM suscripciones WHERE id = $1`,
      [suscripcionId],
    );

    if (rows.length === 0) return;

    const pagosADevolver = rows[0].pagos_realizados % 3;

    if (pagosADevolver === 0) {
      console.log(
        `ℹ️ Suscripción ${suscripcionId} cancelada, no hay pagos pendientes de devolución`,
      );
      return;
    }

    const { rows: pagos } = await pool.query(
      `SELECT * FROM pagos_suscripcion
     WHERE suscripcion_id = $1 AND reembolsado = false
     ORDER BY fecha DESC
     LIMIT $2`,
      [suscripcionId, pagosADevolver],
    );

    const refundClient = new PaymentRefund(client);

    for (const pago of pagos) {
      try {
        await refundClient.create({ payment_id: pago.mp_payment_id });
        await pool.query(
          `UPDATE pagos_suscripcion SET reembolsado = true WHERE id = $1`,
          [pago.id],
        );
        console.log(`💸 Pago ${pago.mp_payment_id} reembolsado`);
      } catch (error) {
        console.error(
          `❌ Error reembolsando pago ${pago.mp_payment_id}:`,
          error,
        );
      }
    }
  };

  try {
    if (!type || !data?.id) {
      console.log("⚠️ Notificación sin type o data.id, ignorando");
      return res.sendStatus(200);
    }

    //-------------------ALTA / CAMBIO DE ESTADO DE SUSCRIPCIÓN-------------------
    if (type === "subscription_preapproval") {
      const preapproval = await preapprovalClient.get({ id: data.id });
      const externalReference = preapproval.external_reference;

      console.log(
        ">>> external_reference:",
        externalReference,
        "status:",
        preapproval.status,
      );

      if (!externalReference) {
        console.log("⚠️ La suscripción no tiene external_reference");
        return res.sendStatus(200);
      }

      const existe = await pool.query(
        `SELECT id FROM suscripciones WHERE external_reference = $1`,
        [externalReference],
      );

      if (existe.rows.length === 0) {
        console.log(
          `⚠️ No se encontró suscripción con external_reference ${externalReference}`,
        );
        return res.sendStatus(200);
      }

      const suscripcionId = existe.rows[0].id;
      const nuevoEstado =
        preapproval.status === "authorized" ? "activo" : preapproval.status;

      const { rows: actualizadas } = await pool.query(
        `UPDATE suscripciones
         SET preapproval_id = $1, estado = $2
         WHERE id = $3 AND estado IS DISTINCT FROM $2
         RETURNING id`,
        [preapproval.id, nuevoEstado, suscripcionId],
      );

      // Si no cambió nada, es una notificación repetida
      if (actualizadas.length === 0) {
        console.log(
          `ℹ️ Suscripción ${suscripcionId} ya estaba en estado ${nuevoEstado}, ignorando`,
        );
        return res.sendStatus(200);
      }

      console.log(
        `✅ Suscripción ${suscripcionId} actualizada a estado: ${nuevoEstado}`,
      );

      if (nuevoEstado === "activo") {
        try {
          const datos = await obtenerDatosEmail(suscripcionId);
          await enviarEmailSuscripcion({
            tipo: "alta",
            suscripcion: datos,
            nuevosPagos: 0,
          });
        } catch (err) {
          console.error("❌ Error enviando email de alta:", err);
        }
      }

      if (preapproval.status === "cancelled") {
        await procesarReembolso(suscripcionId);
      }
    }

    //-------------------PAGO RECURRENTE COBRADO-------------------
    if (type === "subscription_authorized_payment") {
      const authRes = await fetch(
        `https://api.mercadopago.com/authorized_payments/${data.id}`,
        {
          headers: { Authorization: `Bearer ${process.env.TOKEN_MERCADOPAGO}` },
        },
      );
      const auth = await authRes.json();

      if (!authRes.ok || auth.payment?.status !== "approved") {
        console.log("⚠️ Cobro sin pago aprobado todavía, ignorando");
        return res.sendStatus(200);
      }

      const paymentId = auth.payment.id;
      const preapprovalId = auth.preapproval_id;
      console.log(">>> pago recurrente cobrado, preapprovalId:", preapprovalId);

      let existe = await pool.query(
        `SELECT id FROM suscripciones WHERE preapproval_id = $1`,
        [preapprovalId],
      );

      // El cobro puede llegar antes que el evento subscription_preapproval
      if (existe.rows.length === 0 && auth.external_reference) {
        existe = await pool.query(
          `UPDATE suscripciones SET preapproval_id = $1
           WHERE external_reference = $2 RETURNING id`,
          [preapprovalId, auth.external_reference],
        );
      }

      if (existe.rows.length === 0) {
        console.log(
          `⚠️ No se encontró suscripción con preapproval_id ${preapprovalId}`,
        );
        return res.sendStatus(200);
      }

      const suscripcionId = existe.rows[0].id;

      // Si el pago ya estaba registrado, no se vuelve a contar
      const insertado = await pool.query(
        `INSERT INTO pagos_suscripcion (suscripcion_id, mp_payment_id, monto)
         VALUES ($1, $2, $3)
         ON CONFLICT (mp_payment_id) DO NOTHING
         RETURNING id`,
        [suscripcionId, String(paymentId), auth.transaction_amount],
      );

      if (insertado.rows.length === 0) {
        console.log(`ℹ️ Pago ${paymentId} ya registrado, ignorando`);
        return res.sendStatus(200);
      }

      const { rows } = await pool.query(
        `UPDATE suscripciones SET pagos_realizados = pagos_realizados + 1
         WHERE id = $1 RETURNING pagos_realizados`,
        [suscripcionId],
      );
      const nuevosPagos = rows[0].pagos_realizados;

      console.log(
        `✅ Pago registrado. Suscripción ${suscripcionId} ahora tiene ${nuevosPagos} pagos`,
      );

      try {
        const datos = await obtenerDatosEmail(suscripcionId);
        await enviarEmailSuscripcion({
          tipo: nuevosPagos % 3 === 0 ? "envio" : "pago",
          suscripcion: datos,
          nuevosPagos,
        });
      } catch (err) {
        console.error("❌ Error enviando email de pago:", err);
      }

      if (nuevosPagos % 3 === 0) {
        await pool.query(
          `INSERT INTO envios_suscripcion (suscripcion_id, numero_envio, estado)
           VALUES ($1, $2, 'pendiente')`,
          [suscripcionId, nuevosPagos / 3],
        );
        console.log(
          `📦 Envío #${nuevosPagos / 3} generado para la suscripción ${suscripcionId}`,
        );
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("❌ Error en webhook de suscripciones:", error);
    res.sendStatus(500);
  }
};

module.exports = { webhookSuscripciones };