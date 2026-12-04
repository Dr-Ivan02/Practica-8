const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Rechaza también valores no string (p. ej. objetos) para evitar inyección en las consultas
const esTextoNoVacio = (valor) => typeof valor === 'string' && valor.trim() !== ''

// Arma la respuesta campo por campo para que el hash nunca salga del servidor
const datosPublicos = (usuario) => ({
    _id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email
})

const registrar = async (req, res) => {
    try {
        const { nombre, email, password } = req.body ?? {}

        if (![nombre, email, password].every(esTextoNoVacio)) {
            return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios' })
        }

        if (await Usuario.findOne({ email })) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }

        const passwordEncriptada = await bcrypt.hash(password, 10)

        const usuario = await Usuario.create({ nombre, email, password: passwordEncriptada })

        res.status(201).json({ mensaje: 'Usuario registrado', usuario: datosPublicos(usuario) })
    } catch (error) {
        // Dos registros simultáneos con el mismo email: lo detecta el índice único
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }
        res.status(500).json({ mensaje: 'Error al registrar el usuario' })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body ?? {}

        if (![email, password].every(esTextoNoVacio)) {
            return res.status(400).json({ mensaje: 'Email y password son obligatorios' })
        }

        const usuario = await Usuario.findOne({ email })
        const credencialesCorrectas = usuario && await bcrypt.compare(password, usuario.password)

        // Mismo mensaje para email inexistente y password incorrecta: no revela qué emails existen
        if (!credencialesCorrectas) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        res.status(200).json({ mensaje: 'Login exitoso', token, usuario: datosPublicos(usuario) })
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al iniciar sesión' })
    }
}

module.exports = { registrar, login }
