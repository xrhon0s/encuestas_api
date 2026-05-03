const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const router = express.Router();

// Ruta de registro de usuario
router.post('/registro', async (req, res) => {
  const { nombre, email, contraseña } = req.body;

  try {
    // Verificar si el usuario ya existe
    const usuarioExistente = await Usuario.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({ message: 'El usuario ya existe' });
    }

    // Crear el nuevo usuario
    const nuevoUsuario = new Usuario({ nombre, email, contraseña });

    // Guardar el usuario en la base de datos
    await nuevoUsuario.save();

    // Crear un token JWT para el usuario
    const token = jwt.sign({ id: nuevoUsuario._id }, 'secretaClave', { expiresIn: '1h' });

    res.status(201).json({ token }); // Devolver el token al usuario
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar el usuario', error });
  }
});

// Ruta de login de usuario
router.post('/login', async (req, res) => {
  const { email, contraseña } = req.body;

  try {
    // Buscar al usuario por el email
    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(400).json({ message: 'Usuario no encontrado' });
    }

    // Comparar las contraseñas
    const contraseñaValida = await usuario.compararContraseña(contraseña);
    if (!contraseñaValida) {
      return res.status(400).json({ message: 'Contraseña incorrecta' });
    }

    // Crear un token JWT para el usuario
    const token = jwt.sign({ id: usuario._id }, 'secretaClave', { expiresIn: '1h' });

    res.status(200).json({ token }); // Devolver el token al usuario
  } catch (error) {
    res.status(500).json({ message: 'Error al iniciar sesión', error });
  }
});

module.exports = router;