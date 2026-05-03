const mongoose = require('mongoose');

const encuestaSchema = new mongoose.Schema({
  titulo: { type: String, required: true },  // Título de la encuesta
  descripcion: { type: String },  // Descripción de la encuesta

  opciones: [
    {
      nombre: { type: String, required: true },  // Nombre de la opción
      votos: { type: Number, default: 0 }  // Número de votos, por defecto es 0
    }
  ],

  creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }  // Relación con el modelo Usuario
});

const Encuesta = mongoose.models.Encuesta || mongoose.model('Encuesta', encuestaSchema);

module.exports = Encuesta;