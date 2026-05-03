const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema({
    nombre: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    contrasena: {type: String, required: true}
});

// Middleware para hashear la contraseña antes de guardar el usuario
usuarioSchema.pre('save', async function(next) {
    if (!this.isModified('contrasena')) return next();
    this.contrasena = await bcrypt.hash(this.contrasena, 10);  
    next();
});

// Método para comparar la contraseña en el login
usuarioSchema.methods.compararContraseña = async function(contraseña) {
  return bcrypt.compare(contraseña, this.contraseña); // Compara la contraseña proporcionada con la guardada
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;