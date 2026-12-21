import { useContext, useEffect, useState, useRef } from "react";
import "../style/modalcompra.css";
import { TiendaContext } from "../context/TiendaContext";
import { traduccionColores } from "../archivos/diccionarioIngles.js";
import { Carrousel } from "../components/Carrousel.jsx";
import { LiveStock } from "../components/live stock/LiveStock.jsx";
import { SelectorCantidad } from "../components/SelectorCantidad/SelectorCantidad.jsx";
import { InfoStock } from "../components/panel info stock/InfoStock.jsx";
import { Chatbot } from "../components/chatbot/Chatbot.jsx";
import { GuiaTalles } from "../components/guiaTalles/GuiaTalles.jsx";
import { Carrito } from "./Carrito.jsx";
import { MenuDesplegable } from "./MenuDesplegable.jsx";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { formatearPrecio } from "../utils/formatearPrecios.js";
export const ModalCompra = () => {
  const {
    productoSeleccionado,
    setProductoSeleccionado,
    talleSeleccionado,
    setTalleSeleccionado,
    cantidad,
    setCantidad,
    setProductoSeleccionadoCarrito,
    productoSeleccionadoCarrito,
    agregarAlCarrito,
    setOpenCloseMenu,
    setOpenCloseCarrito,
    colorSeleccionado,
    setColorSeleccionado,
    animationCompra,
    setAnimationCompra,
    cerrarModalCompra,
    openCloseModalCompra,
    setOpenCloseModalCompra,
    openCloseInfoStock,
    setOpenCloseInfoStock,
    openCloseGuiaTalles,
    setOpenCloseGuiaTalles,
    visibilidadTitle,
    setVisibilidadTitle,
    openChatbot,
    setOpenChatbot,
    variantes,
    setVariantes,
    index,
    setIndex,
    carrito,
    stockAgotado,
    setStockAgotado,
    modoCompra,
    setModoCompra,
    productoSuscripcion,
    setProductoSuscripcion,
    openCloseEnvios,
    setOpenCloseEnvios,
    visibilidadMenu,
    setVisibilidadMenu,
  } = useContext(TiendaContext);

  const cargandoVariantes = variantes.length === 0;

  const [indexImagenCarrousel, setIndexImagenCarrousel] = useState(0);
  const [mensajeSeleccionaTalle, setMensajeSeleccionaTalle] = useState(false);
  const [animar, setAnimar] = useState(false);
  const inputChatRef = useRef(null);

  const mensajesEndRef = useRef(null);

  useEffect(() => {
    if (carrito.length > 0) {
      setAnimar(true);
    }
  }, [carrito.length]);
  useEffect(() => {}, [openCloseInfoStock]);

  useEffect(() => {
    if (animationCompra) {
      const timer = setTimeout(() => {
        setAnimationCompra(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [animationCompra]);
  useEffect(() => {
    if (stockAgotado) {
      const timer = setTimeout(() => {
        setStockAgotado(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [stockAgotado]);
  const btnOpenCarrito = () => {
    if (talleSeleccionado === null) return;
    setOpenCloseCarrito(true);
  };
  const [mensajes, setMensajes] = useState([]);
  const [inputChat, setInputChat] = useState("");

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);
  const enviarMensaje = async () => {
    if (!inputChat.trim()) return;

    const mensajeUsuario = { role: "user", texto: inputChat };
    setMensajes((prev) => [...prev, mensajeUsuario]);
    setInputChat("");

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/chatbot`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensaje: inputChat }),
      },
    );

    const data = await response.json();
    setMensajes((prev) => [...prev, { role: "bot", texto: data.respuesta }]);
  };
  //------------------ LOGICA DE SELECCION DE VARIANTES (COLORES TALLES Y STOCK)------------------
  const colores = variantes.reduce((acc, item) => {
    const existe = acc.some((c) => c.color_id === item.color_id);
    if (!existe) {
      acc.push({
        color_id: item.color_id,
        color: item.color,
      });
    }

    return acc;
  }, []);

  useEffect(() => {
    if (colores.length > 0 && !colorSeleccionado) {
      setColorSeleccionado(colores[0].color_id);
    }
  }, [colores]);

  const tallesFiltrados = variantes.filter(
    (v) => v.color_id === colorSeleccionado,
  );

  const imagenesPorColor = variantes.reduce((acc, item) => {
    if (item.orden === 3) return acc;

    if (!acc[item.color_id]) {
      acc[item.color_id] = [];
    }

    if (!acc[item.color_id].includes(item.url)) {
      acc[item.color_id].push(item.url);
    }

    return acc;
  }, {});

  const imagenMedidasPorColor = variantes.reduce((acc, item) => {
    if (item.orden === 3) {
      acc[item.color_id] = item.url;
    }
    return acc;
  }, {});
  const imagenesActuales = imagenesPorColor[colorSeleccionado] || [];
  const imagenMedidasActual = imagenMedidasPorColor[colorSeleccionado] || null;

  const tallesUnicos = tallesFiltrados.filter(
    (item, index, self) =>
      index === self.findIndex((v) => v.talle === item.talle),
  );
  const varianteSeleccionada = variantes.find(
    (v) => v.color_id === colorSeleccionado && v.talle === talleSeleccionado,
  );

  const abrirChatbot = () => {
    setOpenChatbot(true);
    setVisibilidadTitle(true);
    inputChatRef.current?.focus();
  };
  return (
    <section className="modal-compra">
      <Chatbot open={openChatbot} onClose={() => setOpenChatbot(false)} />
      <MenuDesplegable />
      <Carrito />
      <SkeletonTheme baseColor="#202020" highlightColor="#444">
        <div className="cont__carrousel--guiatalles">
          {cargandoVariantes ? (
            <Skeleton
              height={350}
              className="modal-compra__carrousel-skeleton"
              baseColor="#29292900"
              highlightColor="#d1cfcf00"
            />
          ) : openCloseGuiaTalles ? (
            <img
              src={imagenMedidasActual}
              alt="Remera plana con medidas"
              className="modal-compra__imagen-medidas"
            />
          ) : (
            <Carrousel imagenes={imagenesActuales} />
          )}

          <GuiaTalles
            visible={openCloseGuiaTalles}
            medidas={{
              NONE: {
                pecho: "selecciona un talle",
                cintura: "0 Cm",
                largo: "0 Cm",
                manga: "0 Cm",
              },
              S: {
                pecho: "42 cm",
                cintura: "42 cm",
                largo: "68 cm",
                manga: "20 cm",
              },
              M: {
                pecho: "44 cm",
                cintura: "44 cm",
                largo: "70 cm",
                manga: "21 cm",
              },
              L: {
                pecho: "46 cm",
                cintura: "46 cm",
                largo: "72 cm",
                manga: "22 cm",
              },
              XL: {
                pecho: "55 cm",
                cintura: "56 cm",
                largo: "78 cm",
                manga: "24 cm",
              },
              XXL: {
                pecho: "60 cm",
                cintura: "61 cm",
                largo: "84 cm",
                manga: "23 cm",
              },
            }}
            talle={talleSeleccionado || "NONE"}
          />
        </div>

        <div className="modal-compra__cont">
          <div className="modal-compra__info">
            <div className="carrousel__circle">
              <span
                className={`carrousel__track--circulo--uno ${
                  index === 1 ? "active__track" : ""
                }`}
                onClick={() => setIndexImagenCarrousel(0)}
              ></span>
              <span
                className={`carrousel__track--circulo--dos ${
                  index === 0 ? "active__track" : ""
                }`}
                onClick={() => setIndexImagenCarrousel(1)}
              ></span>
            </div>

            <div className="modal-compra__cont-titulo-chatbot">
              <h4 className="modal-compra__titulo">
                {cargandoVariantes ? (
                  <Skeleton width={160} />
                ) : (
                  <div>
                    {variantes[0]?.nombre}{" "}
                    <span className="modal-compra__color-seleccionado">
                      {
                        colores.find((c) => c.color_id === colorSeleccionado)
                          ?.color
                      }
                    </span>
                    <span className="modal-compra__talle-seleccionado">
                      {" "}
                      {talleSeleccionado}
                    </span>
                  </div>
                )}
              </h4>
              <div className="modal-compra__cont--svg--ia">
                <img
                  src="\shoppingcart.svg"
                  alt="svg open carrito"
                  className="modal-compra__svg-carrito"
                  onClick={() => setOpenCloseCarrito(true)}
                />
                {carrito.length > 0 && (
                  <span
                    className={`modalcompra__svg--cantidad ${
                      animar ? "animar-carrito" : ""
                    }`}
                    onAnimationEnd={() => setAnimar(false)}
                  >
                    {carrito.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => abrirChatbot()}
                  className="modal-compra__btn-chat"
                >
                  IA
                </button>
              </div>
            </div>
            <div className="modal-compra__colores-talles">
              <h4 className="modal-compra__titulo--colores">Colores</h4>
              <div className="modal-compra__contenedor-btn-colores">
                <div className="modal-compra__cont-btn-colores">
                  {cargandoVariantes
                    ? [1, 2, 3].map((n) => (
                        <Skeleton
                          key={n}
                          circle
                          width={32}
                          height={32}
                          className="modal-compra__color-btn"
                        />
                      ))
                    : colores.map((c) => (
                        <button
                          key={c.color_id}
                          className={`modal-compra__color-btn ${
                            colorSeleccionado === c.color_id ? "active" : ""
                          }`}
                          style={{
                            backgroundColor:
                              traduccionColores[c.color?.toLowerCase()],
                          }}
                          onClick={() => {
                            setColorSeleccionado(c.color_id);
                            setTalleSeleccionado(null);
                            setIndexImagenCarrousel(0);
                            setCantidad(1);
                            setIndex(0);
                          }}
                        ></button>
                      ))}
                </div>
                <h4 className="modal-compra__precio">
                  <span className="modal-compra__precio--unidad">
                    {modoCompra === "suscripcion" ? (
                      ""
                    ) : (
                      <span className="parpadeo-suscripcion">UNIT</span>
                    )}{" "}
                  </span>
                  {cargandoVariantes ? (
                    <Skeleton width={50} />
                  ) : modoCompra === "suscripcion" ? (
                    <>
                      <span className="modal-compra__precio--unidad parpadeo-suscripcion">
                        Suscripcion{" "}
                      </span>
                      ${formatearPrecio(7500)}
                      <span className="modal-compra__precio--unidad">/Mes</span>
                    </>
                  ) : (
                    <>${formatearPrecio(variantes[0]?.precio)} </>
                  )}
                </h4>
              </div>
            </div>
            {cargandoVariantes ? (
              <div className="modal-compra__mensaje-cargando">
                <svg
                  className="modal-compra__triangulo"
                  viewBox="0 0 100 90"
                  aria-hidden="true"
                >
                  <polygon points="50,8 92,82 8,82" pathLength="100" />
                </svg>
                <span className="modal-compra__mensaje-cargando--texto">
                  Calibrando Ambiente Virtual
                </span>
              </div>
            ) : (
              <div className="modal-compra__talles">
                <div className="modal-compra__talles-botones">
                  <div className="modal-compra__cont-talles-botones">
                    {cargandoVariantes
                      ? [1, 2, 3, 4].map((n) => (
                          <Skeleton key={n} width={50} height={46} />
                        ))
                      : tallesUnicos
                          .filter((t) => t.stock > 0)
                          .sort((a, b) => {
                            const orden = ["S", "M", "L", "XL", "XXL"];
                            return (
                              orden.indexOf(a.talle) - orden.indexOf(b.talle)
                            );
                          })
                          .map((v, index) => (
                            <button
                              key={index}
                              className={`modal-compra__talle-btn ${
                                talleSeleccionado === v.talle ? "active" : ""
                              }`}
                              onClick={() => {
                                setTalleSeleccionado(v.talle);
                                setCantidad(1);
                                setMensajeSeleccionaTalle(false);
                              }}
                            >
                              {v.talle}
                            </button>
                          ))}
                  </div>
                  <div className="modal--compra__cont__guiatalles">
                    <p
                      className="modal--compra__cont__guiatalles--mensage"
                      style={{
                        visibility:
                          openCloseGuiaTalles && !talleSeleccionado
                            ? "visible"
                            : "hidden",
                      }}
                    >
                      Elegí un talle para ver medidas
                    </p>

                    <span
                      className="material-symbols-outlined modal--compra__cont__guiatalles--btn"
                      onClick={() => setOpenCloseGuiaTalles((prev) => !prev)}
                    >
                      settings_accessibility
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="modal-compra__contenedor-cantidad">
              <div className="modal-compra__stock">
                <SelectorCantidad
                  cantidad={cantidad}
                  setCantidad={setCantidad}
                  max={varianteSeleccionada?.stock}
                  disabled={!talleSeleccionado}
                  varianteId={varianteSeleccionada?.variante_id}
                />
                <LiveStock
                  stock={varianteSeleccionada?.stock}
                  onClick={() => {
                    setOpenCloseInfoStock((prev) => !prev);
                  }}
                />
                <InfoStock />
              </div>
            </div>
            <div
              className={
                cantidad > 1
                  ? "modal-compra__total"
                  : "modal-compra__total--active"
              }
            >
              <div className="modal-compra__total-cont">
                <h3 className="modal-compra__precio-label">TOTAL:</h3>
                {variantes && (
                  <h4 className="modal-compra__precio-total" key={cantidad}>
                    ${formatearPrecio(variantes[0]?.precio * cantidad)}
                  </h4>
                )}
              </div>
            </div>

            <div className="modal-compra__acciones">
              <div
                className={
                  mensajeSeleccionaTalle
                    ? "mensaje-selecciona-talle mensaje-selecciona-talle__active"
                    : "mensaje-selecciona-talle"
                }
              >
                <p className="mensaje-selecciona-talle__text">
                  Selecciona un talle
                </p>
              </div>
              <div
                className={
                  stockAgotado
                    ? "mensaje-selecciona-talle mensaje-selecciona-talle__active"
                    : "mensaje-selecciona-talle"
                }
              >
                <p className="mensaje-selecciona-talle__text">
                  No hay más stock disponible
                </p>
              </div>

              <button
                className="modal-compra__btn-agregar"
                disabled={animationCompra}
                onClick={() => {
                  if (animationCompra) return;
                  if (talleSeleccionado === null)
                    return setMensajeSeleccionaTalle(true);
                  setMensajeSeleccionaTalle(false);

                  const producto = {
                    id: variantes[0]?.producto_id,
                    nombre: variantes[0]?.nombre,
                    precio: variantes[0]?.precio,
                  };

                  if (modoCompra === "suscripcion") {
                    agregarAlCarrito(
                      producto,
                      talleSeleccionado,
                      1,
                      colorSeleccionado,
                      imagenesActuales[0],
                      varianteSeleccionada.stock,
                    );
                    setOpenCloseModalCompra(false);
                    setOpenCloseEnvios(true);
                    setVisibilidadMenu(false);
                    return;
                  }

                  agregarAlCarrito(
                    producto,
                    talleSeleccionado,
                    cantidad,
                    colorSeleccionado,
                    imagenesActuales[0],
                    varianteSeleccionada.stock,
                  );
                }}
              >
                {!talleSeleccionado
                  ? "Selecciona un talle"
                  : modoCompra === "suscripcion"
                    ? "Crear suscripción"
                    : animationCompra
                      ? "¡Listo!"
                      : "Agregar al Carrito"}
              </button>
            </div>
          </div>
        </div>
      </SkeletonTheme>
    </section>
  );
};
