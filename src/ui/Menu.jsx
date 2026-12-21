import { useContext, useState } from "react";
import "../style/menu.css";
import { MenuDesplegable } from "./MenuDesplegable";
import { TiendaContext } from "../context/TiendaContext";
export const Menu = () => {
const {openCloseMenu, setOpenCloseMenu, carrito,visibilidadTitle, openCloseCarrito, openChatbot, openCloseEnvios} = useContext(TiendaContext)

  return (
    <section className={openCloseMenu || openCloseCarrito || openChatbot || openCloseEnvios ? "menu menu-hidden" : "menu"}>
      <div className="img-back-container">
      </div>
      <div className={"menu__container"}>
        <ul className="menu__list" onClick={(e)=>{e.stopPropagation(); setOpenCloseMenu(prev => !prev);
        }}>
          <li className="menu__item">
            <img className="menu__icon" src="public\menu-horizontal-del-svgrepo-com (1).svg"/>
          </li>
        </ul>
      </div>
    </section>
  );
};
