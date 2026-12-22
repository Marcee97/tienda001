import { useContext, useEffect, useState } from "react";
import "../style/menu.css";
import { TiendaContext } from "../context/TiendaContext";
export const Menu = () => {
  const {
    openCloseMenu,
    setOpenCloseMenu,
    openCloseSuscripciones,
    setOpenCloseSuscripciones,
    openChatbot,
    openCloseEnvios,
    setOpenCloseCarrito,
    openCloseCarrito
  } = useContext(TiendaContext);
  const [animarSuscripcion, setAnimarSuscripcion] = useState(false);
const mostrarSuscripcion =
  animarSuscripcion && !openCloseMenu && !openCloseCarrito;
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimarSuscripcion(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);
  return (
    <section
      className={
        openCloseMenu || openCloseCarrito || openChatbot || openCloseEnvios
          ? "menu menu-hidden"
          : "menu"
      }
    >
      <div className="img-back-container"></div>
      <div className={"menu__container"}>
        {(!openCloseMenu || !openCloseCarrito) && (
          <button
           className={`menu_container--text-plegable ${
    mostrarSuscripcion ? "menu_container--text-plegable--active" : ""
  }`}
            onClick={() => setOpenCloseSuscripciones(true)}
          >
            Suscribite
          </button>
        )}
        <ul
          className="menu__list"
          onClick={(e) => {
            e.stopPropagation();
            setOpenCloseMenu((prev) => !prev);
          }}
        >
          <li className="menu__item">
            <img
              className="menu__icon"
              src="public\menu-horizontal-del-svgrepo-com (1).svg"
            />
          </li>
        </ul>
      </div>
    </section>
  );
};
