const mongoose = require('mongoose')

const productoSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
        required: true
    },
    precio: {
        type: Number,
        required: true,
        min: 0
    },
    creadoEn: {
        type: Date,
        default: Date.now
    }
})

module.exports = mongoose.model('Producto', productoSchema)
