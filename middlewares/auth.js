const jwt = require('jsonwebtoken')

const verificarToken = (req, res, next) => {
    const encabezado = req.headers.authorization

    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Falta el token de autenticacion' })
    }

    try {
        req.usuario = jwt.verify(encabezado.split(' ')[1], process.env.JWT_SECRET)
    } catch (error) {
        return res.status(401).json({ mensaje: 'Token invalido o expirado' })
    }

    next()
}

module.exports = verificarToken
