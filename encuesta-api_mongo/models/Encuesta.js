const mongoose = require('mongoose');

const encuestaSchema = new mongoose.Schema({
    titulo: {type: String, required: true},
    descripcion: {type: String},

    opciones: [
        {
            nombre: {type: String, required: true},
            votos: {type: Number, default: 0}
        }
    ],

    creadoPor: {type: mongoose.Schema.Types.ObjectId, ref: 'Usuario'}
})

const Encuesta = mongoose.models.Encuesta || mongoose.model('Encuesta', encuestaSchema);

module.exports = Encuesta;