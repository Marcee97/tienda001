import { useContext, useState } from "react";
import "../style/menudesplegable.css";
import { TiendaContext } from "../context/TiendaContext";
import { Carrito } from "./Carrito";
export const MenuDesplegable = () => {
  const {
    openCloseMenu,
    setOpenCloseMenu,
    openCloseCarrito,
    setOpenCloseCarrito,
    carrito,
    cerrarModalCompra,
    setOpenCloseModalCompra,
    openCloseSuscripciones,
    setOpenCloseSuscripciones,
    modoCompra,
    setModoCompra,
    cambiarModo,
  } = useContext(TiendaContext);

  const [seccionAbierta, setSeccionAbierta] = useState(null);

  const toggleSeccion = (e, seccion) => {
    e.stopPropagation();
    setSeccionAbierta((prev) => (prev === seccion ? null : seccion));
  };
  return (
    <section
      className={openCloseMenu ? "menu-desplegable-active" : "menu-desplegable"}
      onClick={(e) => {
        e.stopPropagation();
        setOpenCloseMenu(false);
      }}
    >
      <div className="menu-desplegable-title">
        <p className="menu-desplegable-title-svg">
          <svg viewBox="0 0 120 120" width="30" height="30">
            <path
              d="M 15 105 L 60 10 L 105 105"
              stroke="white"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="menu-desplegable-title-text">rt3mia</span>
        </p>
      </div>
      <div
        className="menu-desplegable-cont"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="menu-desplegable__icon-close-carrito">
          <img
            className="menu-desplegable-icons"
            src="\shoppingcart.svg"
            onClick={(e) => {
              e.stopPropagation();
              setOpenCloseCarrito((prev) => !prev);
            }}
          />

          {carrito.length > 0 && (
            <p className="menu-desplegable__icon-cantidad-productos">
              {carrito.length}
            </p>
          )}
          <span
            className={"material-symbols-outlined menu-desplegable-icons"}
            onClick={(e) => setOpenCloseMenu(false)}
          >
            close
          </span>
        </div>
        <ul className="menu-desplegable-lista">
          {modoCompra === "suscripcion" ? (
            <li>
              <p className="menu__desplegable--numero-orden">
                (01)
                <span
                  className="menu__desplegable--text-item"
                  onClick={() => {
                    setModoCompra((prev) => !prev);
                    cambiarModo("unica");
                    setOpenCloseMenu(false);
                  }}
                >
                  Compra
                </span>
              </p>
            </li>
          ) : (
            <li
              className="menu-desplegable-item"
              onClick={(e) => {
                toggleSeccion(e, "suscribirme");
                setOpenCloseSuscripciones(true);
              }}
            >
              <p className="menu__desplegable--numero-orden">
                (01)
                <span className="menu__desplegable--text-item">
                  Suscribirme
                </span>
              </p>
            </li>
          )}

          <li
            className="menu-desplegable-item"
            onClick={(e) => toggleSeccion(e, "sorteos")}
          >
            <p className="menu__desplegable--numero-orden">
              (02)
              <span className="menu__desplegable--text-item">Sorteos</span>
            </p>

            <div
              className={`menu-desplegable__seccion ${
                seccionAbierta === "sorteos"
                  ? "menu-desplegable__seccion--active"
                  : ""
              }`}
            >
              <p className="menu__desplegable--contenido-text">
                Informacion Sobre Sorteos
              </p>
            </div>
          </li>

          <li
            className="menu-desplegable-item"
            onClick={(e) => toggleSeccion(e, "ubicacion")}
          >
            <p className="menu__desplegable--numero-orden">
              (03)
              <span className="menu__desplegable--text-item">Contacto</span>
            </p>
            <div
              className={`menu-desplegable__seccion ${
                seccionAbierta === "ubicacion"
                  ? "menu-desplegable__seccion--active"
                  : ""
              }`}
            >
              <p className="menu__desplegable--contenido-text">
                WhatsApp:3385442191
              </p>
            </div>
          </li>
        </ul>
        <div className="menu-desplegable__footer">
          <img
            src="\MP_RGB_HANDSHAKE_pluma_horizontal (1).svg"
            alt="mercadopago svg"
            className="menu-desplegable__footer--svg"
          />
        </div>
      </div>
    </section>
  );
};
