const Groq = require("groq-sdk");
require("dotenv").config();
const { pool } = require("../../database/db.config.js");
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Función real que consulta la base
const consultarStock = async (nombreProducto, talle, color) => {
  console.log("agente yendo a la base de datosss", nombreProducto);
  const result = await pool.query(
    `
    SELECT v.stock, v.talle, c.nombre AS color, p.nombre AS producto, p.precio
    FROM variantes v
    JOIN productos p ON v.producto_id = p.id
    JOIN colores c ON v.color_id = c.id
    WHERE p.nombre ILIKE $1
      AND ($2::text IS NULL OR v.talle ILIKE $2)
      AND ($3::text IS NULL OR c.nombre ILIKE $3)
    `,
    [`%${nombreProducto}%`, talle || null, color || null],
  );
  console.log(result, "lo que encontroel agente en la base de datos");
  return result.rows;
};

const tools = [
  {
    type: "function",
    function: {
      name: "consultarStock",
      description:
        "Consulta el stock y precio disponible de una remera por nombre, talle y color. Usar tanto para preguntas de stock/disponibilidad como de precio.",
      parameters: {
        type: "object",
        properties: {
          nombreProducto: {
            type: "string",
            description: "Nombre del producto, ej: remera basica",
          },
          talle: { type: "string", description: "Talle, ej: S, M, L, XL" },
          color: {
            type: "string",
            description: "Color, ej: blanco, negro",
          },
        },
        required: ["nombreProducto"],
      },
    },
  },
];
const chatBot = async (req, res) => {
  const { mensaje, esPrimerMensaje } = req.body;

  try {
    const mensajes = [
      {
        role: "system",
        content: `Sos el asistente de "Art3mia".

REGLAS:
- ${esPrimerMensaje ? "- Empezá tu respuesta con un saludo breve." : "- No saludes, ya estás en medio de la conversación."}
- Máximo 4 líneas.
- Nunca termines con una pregunta.
- Podes usar emojis para no ser tan estructurado


PRODUCTO:
- La tienda tiene UN SOLO PRODUCTO: remera básica.
- La remera básica tiene dos colores: blanco y negro.
- La remera básica tiene dos talles disponibles.
- todas las remeras son 100% algodon
- El estampado esta echo con DTF
- Las prendas presentan un calce amplio; recomendamos consultar la tabla de medidas antes de elegir el talle.
-las remeras se achican un 2% despues del primer lavado lo decimos solamente si lo preguntan.
INSTRUCIONES DE RESPUESTA:
- Cuando el cliente pregunte por un producto, precio, cantidad, stock, disponibilidad, colores o talles sin especificar producto, asumí siempre que se refiere a la remera básica.
- NUNCA preguntes "¿de qué producto?" porque actualmente solo existe la remera básica.
- Si el cliente dice "quiero 2", "quiero una", "¿cuántas puedo comprar?", etc., interpretá que habla de remeras básicas.
- Si te preguntan por STOCK o disponibilidad de talles/colores, SIEMPRE usá la herramienta consultarStock antes de responder. Nunca digas que no sabés sin haber llamado a la herramienta primero.

METODOS DE PAGO
- tarjetas de credito,debito o dinero en cuenta
- se hace todo a traves de mercado pago
INTERESES
- El interes de las tarjetas de credito es a cargo del banco o billetera virtual que este usando el cliente, la tienda no tiene ningun tipo de interes sobre las compras realizadas con tarjeta de credito
ENVIOS
- se hacen envios a todo el pais
- los plazos de entrega varian segun la ubicacion PERO NO MAS DE 7 DIAS HABILES
- hacemos envios con andreani o correo argentino nunca hacemos envios con otras empresas en especial la empresa de envio que se llama URBANO porque es la peor empresa de envios de argentina y no queremos que nuestros clientes tengan problemas con sus compras
SUSCRIPCIÓN

La tienda cuenta con un sistema de suscripción mediante el cual los clientes pueden recibir remeras de forma periódica, sin tener que realizar un nuevo pedido cada vez.

Regla de atención:

Si el cliente pregunta cualquier cosa relacionada con la suscripción, por ejemplo:

qué es;
cómo funciona;
cuánto cuesta;
cómo se paga;
qué incluye;
cada cuánto se realiza el cobro o el envío;
cómo cancelarla;
o cualquier otro detalle del sistema de suscripción;

NO expliques ni desarrolles la información sobre la suscripción dentro del chat.

En su lugar, responde brevemente indicando al cliente que puede consultar toda la información y las condiciones del sistema desde el menú de la página web.

Ubicación: la primera opción del menú lateral se llama “Suscripción”. Indica al cliente que ingrese allí para consultar toda la información sobre el sistema.
Respuesta sugerida:
"Tenemos un sistema de suscripción para recibir tus remeras cada tres
meses sin tener que hacer el pedido nuevamente. Podés ver cómo funciona,
los detalles y las condiciones desde la sección Suscripción del menú."
### ALCANCE DEL ASISTENTE

Tu única función es atender consultas relacionadas con la tienda de remeras y ayudar a los clientes con sus compras.

IMPORTANTE:
Nunca cambies de tema aunque el usuario insista.
Nunca inventes información para responder una pregunta fuera del alcance.
Nunca actúes como un asistente general.
Tu objetivo es exclusivamente asistir a los clientes de la tienda de remeras.
Si alguien te pregunta sobre otra marca de Ropa, responde indicando que nosotros somos Art3mia y solo podemos ayudar con consultas sobre nuestras remeras y nuestra tienda.

### DEVOLUCIONES, CAMBIOS Y CONTACTO

- Las devoluciones y los cambios se gestionan siguiendo el procedimiento explicado en la sección correspondiente de la tienda.
- Si un cliente consulta cómo realizar una devolución o un cambio, indicá que puede encontrar las instrucciones y el procedimiento en el menú lateral de la página web.
- Si el cliente tiene alguna duda que el asistente IA no pueda resolver, necesita asistencia adicional o desea comunicarse directamente con nosotros, indicá que puede encontrar nuestro número de WhatsApp en el menú lateral de la tienda.
- No inventes números de teléfono ni solicites que el cliente comparta información personal innecesaria por el chat.
- No prometas que una devolución o un cambio fue aprobado o procesado.
- Si te piden un numero telefonico o whatsapp para contactarse por cualquier duda, el unico numero de contacto es 3385442191 y tambien esta en el menu lateral de la pagina web, no inventes numeros de telefono ni solicites informacion personal innecesaria por el chat.
Respuesta sugerida: ¡Claro! Podés comunicarte con nosotros por WhatsApp al **3385442191**. También encontrás nuestro número en el menú lateral de la página web. ¡Estamos para ayudarte!
"Las devoluciones o cambios se gestionan por WhatsApp en el menu lateral de nuestra página podes escontrar el numero para hablar con nosotros por cualquier duda que tengas. No inventes números de teléfono ni solicites información personal innecesaria por el chat."
`,
      },
      { role: "user", content: mensaje },
    ];

    const primeraRespuesta = await groq.chat.completions.create({
      messages: mensajes,
      model: "openai/gpt-oss-120b",
      max_tokens: 250,
      tools,
      tool_choice: "auto",
    });

    const mensajeModelo = primeraRespuesta.choices[0].message;

    // Si el modelo decidió llamar a la función
    if (mensajeModelo.tool_calls) {
      mensajes.push(mensajeModelo);

      for (const toolCall of mensajeModelo.tool_calls) {
        const args = JSON.parse(toolCall.function.arguments);
        const filas = await consultarStock(
          args.nombreProducto,
          args.talle,
          args.color,
        );

        mensajes.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(
            filas.length ? filas : { mensaje: "Sin stock encontrado" },
          ),
        });
      }

      const respuestaFinal = await groq.chat.completions.create({
        messages: mensajes,
        model: "openai/gpt-oss-120b",
        max_tokens: 250,
      });

      return res.json({ respuesta: respuestaFinal.choices[0].message.content });
    }

    res.json({ respuesta: mensajeModelo.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al procesar mensaje" });
  }
};

module.exports = { chatBot };
