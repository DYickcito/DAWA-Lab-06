import Producto from "../models/Producto.js";
import Categoria from "../models/Categoria.js";

export const crearProducto = async (req, res) => {
  try {
    const producto = await Producto.create(req.body);
    return res.status(201).json({ ok: true, data: producto });
  } catch (error) {
    return res.status(400).json({ ok: false, mensaje: error.message });
  }
};

export const obtenerProductos = async (req, res) => {
  try {

    const { page = 1, limit = 5, categoria, sort, search } = req.query;
    let filtro = {};

    // 🔍 Filtro por categoría (Ahora 'categoria' será un ID alfanumérico, no un número)
    if (categoria) {
      filtro.categoria = categoria; 
    }

    // 🧠 Búsqueda por nombre
    if (search) {
      filtro.nombre = { $regex: search, $options: "i" }; 
    }

    // 🔽 Ordenamiento por precio
    let orden = {};
    if (sort === "asc") orden.precio = 1;
    if (sort === "desc") orden.precio = -1;

    // 📄 Consulta con POPULATE
    const productos = await Producto.find(filtro)
      .populate("categoria", "nombre") // Solo traemos el campo 'nombre' de la categoría
      .sort(orden)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    return res.json({ ok: true, data: productos });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return res.status(500).json({ ok: false, mensaje: "Error del servidor" });
  }
};

export const obtenerProducto = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id).populate("categoria", "nombre descripcion"); 

    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: "Producto no encontrado" });
    }

    return res.json({ ok: true, data: producto });
  } catch (error) {
    return res.status(400).json({ ok: false, mensaje: "ID inválido" });
  }
};

export const actualizarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: "Producto no encontrado" });
    }

    return res.json({ ok: true, data: producto });
  } catch (error) {
    return res.status(400).json({ ok: false, mensaje: error.message || "ID inválido" }); 
  }
};

export const eliminarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: "Producto no encontrado" });
    }

    return res.json({ ok: true, mensaje: "Producto eliminado correctamente" });
  } catch (error) {
    return res.status(400).json({ ok: false, mensaje: "ID inválido" });
  }
};