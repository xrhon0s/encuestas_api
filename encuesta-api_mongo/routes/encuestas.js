const express = require('express');
const router = express.Router();
const Encuesta = require('../models/encuesta');

router.post('/', async (requestAnimationFrame, res) => {
    try {
        const {titulo, descripcion, opciones} = req.body;
    
    const nuevaEncuesta = new Encuesta({
        titulo,
        descripcion,
        opciones
    });

    await nuevaEncuesta.save();
    res.status(201).json(nuevaEncuesta);
    } catch (error) {
        res.status(400).json({error: 'Error al crear la encuesta'});
    }
    });

    module.exports = router;