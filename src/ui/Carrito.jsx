import { useContext, useEffect } from "react";
import "../style/carrito.css";
import { TiendaContext } from "../context/TiendaContext";
import { SelectorCantidad } from "../components/SelectorCantidad/SelectorCantidad";
import { formatearPrecio } from "../utils/formatearPrecios";
export const Carrito = () => {
  const {
    openCloseCarrito,
    setOpenCloseCarrito,
    carrito,
    setCarrito,
    cambiarCantidad,
    ejecutarCompraCarrito,
    openCloseEnvios,
    setOpenCloseEnvios,
    setOpenCloseMenu,
  } = useContext(TiendaContext);
  const nombresColores = {
    1: "Blanco",
    2: "Negro",
    3: "Marrón",
  };
  const deleteItem = (id, talle, color) => {
    console.log(id, talle, color);
    setCarrito((prevCarrito) =>
      prevCarrito.filter(
        (item) =>
          !(item.id === id && item.talle === talle && item.color === color),
      ),
    );
  };

  return (
    <section
      className={openCloseCarrito ? "carrito carrito--active" : "carrito"}
    >
      <div className="carrito__cabecera">
        <img
          className="carrito__close"
          onClick={(e) => {
            setOpenCloseCarrito((prev) => !prev);
            e.stopPropagation();
          }}
          src="\back-w-svgrepo-com.svg"
        />
        <h3 className="carrito__cabecera--title">Carrito</h3>
        <img src="\menu-horizontal-del-svgrepo-com (1).svg" alt="puntos menu" />
      </div>
      <div className="carrito__container">
        {carrito.length > 0 ? (
          carrito.map((item, index) => (
            <article className="carrito__item" key={index}>
              <img
                className="carrito__item-image"
                src={item.imagen}
                alt={item.nombre}
              />
              <div className="carrito__item-cont">
                <div className="carrito__item-cont-cabecera">
                  <h4 className="carrito__item-title">{item.nombre}</h4>
                  <img
                    src="\close-svgrepo-com.svg"
                    alt="icono para borrar"
                    onClick={() => deleteItem(item.id, item.talle, item.color)}
                    className="carrito__icono--delete"
                  />
                </div>
                <div className="carrito__item--cont--talle--color">
                  <p className="carrito__item-talle">Talle: {item.talle}</p>
                  <p>{nombresColores[item.color] || "Color desconocido"}</p>
                </div>
                <p className="carrito__item-precio">
                  ${formatearPrecio(item.precio)}
                </p>
                <div className="carrito__item-control-cantidad">
                  <SelectorCantidad
                    cantidad={item.cantidad}
                    setCantidad={(nuevaCantidad) =>
                      cambiarCantidad(
                        item.id,
                        item.talle,
                        item.color,
                        nuevaCantidad,
                      )
                    }
                    max={item.stock}
                  />
                </div>
              </div>
              <div className="carrito__cont--selector-cantidad"></div>
            </article>
          ))
        ) : (
          <div className="carrito__empty">
            <div className="carrito__empty--cont">
              <p className="carrito__empty-text">Tu carrito está vacío</p>
              <button
                className="carrito__button"
                onClick={(e) => (
                  setOpenCloseCarrito(false),
                  setOpenCloseMenu(false),
                  e.stopPropagation()
                )}
              >
                IR A COMPRAR
              </button>
            </div>
          </div>
        )}
      </div>
      <div
        className={
          carrito.length > 0
            ? "carrito__footer"
            : "carrito__footer carrito__inactive"
        }
      >
        <div
          className={
            carrito.length ? "carrito__total" : "carrito__total--inactive"
          }
        >
          <div className="carrito__total--subtotal-cont">
            <p className="carrito__total--subtotal">
              Precio original
              <span className="carrito__total--subtotal--number">
                $
                {formatearPrecio(
                carrito.reduce(
                    (total, item) => total + item.precio * item.cantidad,
                    0,
                  ),
                )}
              </span>
            </p>
            <p className="carrito__total--subtotal-envio-cont">
             El envío ya está incluido en el precio que ves.
              <span className="carrito__total--subtotal-envio"></span>
            </p>
          </div>
          <p className="carrito__total-label">
            Total{" "}
            <span className="carrito__total-price">
              {" "}
              $
              {formatearPrecio(
                carrito.reduce(
                  (total, item) => total + item.precio * item.cantidad,
                  0,
                ) 
              )}
            </span>
          </p>
        </div>
        <div className="carrito__actions">
          <button
            className={
              carrito.length ? "carrito__button" : "carrito__button--inactive"
            }
            onClick={(e) => {
              e.stopPropagation();
              if (carrito.length === 0) return;
              setOpenCloseEnvios((prev) => !prev);
            }}
          >
            Comprar
          </button>
        </div>
      </div>
    </section>
  );
};
