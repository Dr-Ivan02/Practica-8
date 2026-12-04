const Producto = require('../models/Producto')

// precio 0 es válido, por eso se compara con undefined en lugar de usar Boolean()
const datosCompletos = ({ nombre, descripcion, precio }) =>
    Boolean(nombre) && Boolean(descripcion) && precio !== undefined && precio !== ''

const obtenerProductos = async (req, res) => {
    try {
        const productos = await Producto.find().sort({ creadoEn: -1 })
        res.json(productos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los productos' })
    }
}

const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        // findById lanza error si el id no tiene formato de ObjectId
        res.status(400).json({ mensaje: 'Id de producto inválido' })
    }
}

const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body ?? {}

        if (!datosCompletos({ nombre, descripcion, precio })) {
            return res.status(400).json({ mensaje: 'Nombre, descripcion y precio son obligatorios' })
        }

        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })
        res.status(201).json(nuevoProducto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Datos inválidos', error: error.message })
    }
}

const actualizarProducto = async (req, res) => {
    try {
        const productoExistente = await Producto.findById(req.params.id)

        if (!productoExistente) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        const { nombre, descripcion, precio } = req.body ?? {}

        if (!datosCompletos({ nombre, descripcion, precio })) {
            return res.status(400).json({ mensaje: 'Nombre, descripcion y precio son obligatorios' })
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )

        res.status(200).json(productoActualizado)
    } catch (error) {
        res.status(400).json({ mensaje: 'Datos inválidos', error: error.message })
    }
}

const eliminarProducto = async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json({ mensaje: 'Producto eliminado', producto: productoEliminado })
    } catch (error) {
        res.status(400).json({ mensaje: 'Id de producto inválido' })
    }
}

module.exports = {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}
