import { createContext, useEffect, useState } from "react";

export const TiendaContext = createContext();

export const TiendaProvider = ({ children }) => {
  const [variantes, setVariantes] = useState([]);

  const [productoSeleccionado, setProductoSeleccionado] = useState(false);
  const [openCloseMenu, setOpenCloseMenu] = useState(false);
  const [openCloseCarrito, setOpenCloseCarrito] = useState(false);
  const [talleSeleccionado, setTalleSeleccionado] = useState(null);
  const [colorSeleccionado, setColorSeleccionado] = useState(null);
  const [animationCompra, setAnimationCompra] = useState(false);
  const [openCloseModalCompra, setOpenCloseModalCompra] = useState(false);
  const [openCloseEnvios, setOpenCloseEnvios] = useState(false);
  const [openCloseInfoStock, setOpenCloseInfoStock] = useState(false);
  const [openCloseGuiaTalles, setOpenCloseGuiaTalles] = useState(false);
  const [openCloseSuscripciones, setOpenCloseSuscripciones] = useState(false);
  const [visibilidadTitle, setVisibilidadTitle] = useState(false);
  const [openChatbot, setOpenChatbot] = useState(false);
  const [index, setIndex] = useState(0);
  const [stockAgotado, setStockAgotado] = useState(false);
  const [visibilidadMenu, setVisibilidadMenu] = useState(true);
  const [modoCompra, setModoCompra] = useState("unica"); // "unica" | "suscripcion"
  const [productoSuscripcion, setProductoSuscripcion] = useState(null);

  const [productoSeleccionadoCarrito, setProductoSeleccionadoCarrito] =
    useState([]);

  const [carrito, setCarrito] = useState([]);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    const variantesDeProducto = async () => {
      const data = await fetch(`${import.meta.env.VITE_API_URL}/api/variantes`);
      const variantesObtenidas = await data.json();
      setVariantes(variantesObtenidas);
    };
    variantesDeProducto();
  }, []);

  const agregarAlCarrito = (
    producto,
    talle,
    cantidad,
    color,
    imagen,
    stock,
  ) => {
    if (!stock)
      return console.log("No hay stock disponible para este producto");

    const existe = carrito.find(
      (item) =>
        item.id === producto.id && item.talle === talle && item.color === color,
    );

    const cantidadEnCarrito = existe?.cantidad || 0;

    if (cantidadEnCarrito + cantidad > stock) {
      setStockAgotado(true);
      return;
    }

    setCarrito((prev) => {
      const existeEnPrev = prev.find(
        (item) =>
          item.id === producto.id &&
          item.talle === talle &&
          item.color === color,
      );
      if (existeEnPrev) {
        return prev.map((item) =>
          item.id === producto.id &&
          item.talle === talle &&
          item.color === color
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item,
        );
      }
      setAnimationCompra(true);
      return [...prev, { ...producto, talle, cantidad, color, imagen, stock }];
    });
  };

  const cambiarCantidad = (id, talle, color, nuevaCantidad) => {
    setCarrito((prev) =>
      prev.map((item) =>
        item.id === id && item.talle === talle && item.color === color
          ? { ...item, cantidad: nuevaCantidad }
          : item,
      ),
    );
  };

  const ejecutarCompraCarrito = async () => {
    try {
      const res = await fetch(
        "http://localhost:3000/api/pagos/crear-preferencia",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ carrito }),
        },
      );
    } catch (error) {
      console.error("error de compra", error);
    }
  };

  const [datosFormulario, setDatosFormulario] = useState({
    nombre: "",
    calle: "",
    numero: "",
    provincia: "",
    ciudad: "",
    codigoPostal: "",
    telefono: "",
    email: "",
  });

  const cambiarModo = (modo) => {
    console.log("cambiarModo:", modo);
    setCarrito([]);
    setModoCompra(modo);
  };

  return (
    <TiendaContext.Provider
      value={{
        productoSeleccionado,
        setProductoSeleccionado,
        openCloseMenu,
        setOpenCloseMenu,
        openCloseCarrito,
        setOpenCloseCarrito,
        talleSeleccionado,
        setTalleSeleccionado,
        cantidad,
        setCantidad,
        carrito,
        setCarrito,
        agregarAlCarrito,
        cambiarCantidad,
        ejecutarCompraCarrito,
        colorSeleccionado,
        setColorSeleccionado,
        animationCompra,
        setAnimationCompra,
        openCloseModalCompra,
        setOpenCloseModalCompra,
        openCloseEnvios,
        setOpenCloseEnvios,
        openCloseInfoStock,
        setOpenCloseInfoStock,
        datosFormulario,
        setDatosFormulario,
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
        stockAgotado,
        setStockAgotado,
        modoCompra,
        setModoCompra,
        productoSuscripcion,
        setProductoSuscripcion,
        openCloseSuscripciones,
        setOpenCloseSuscripciones,
        cambiarModo,
        visibilidadMenu,
        setVisibilidadMenu,
      }}
    >
      {children}
    </TiendaContext.Provider>
  );
};
