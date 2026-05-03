const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const Encuesta = require('./models/Encuesta');
const encuestasRoutes = require('./routes/encuestas'); // Importar las rutas de encuestas

const app = express();

// Middleware
app.use(express.json());  // Para parsear JSON
app.use(cors());  // Habilitar CORS para poder hacer peticiones desde el frontend

// Conexión a MongoDB
mongoose.connect('mongodb://localhost:27017/encuestas')
  .then(() => console.log('Conectado a MongoDB'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

// Creamos el servidor de Express
const server = app.listen(5000, () => {
  console.log('Servidor corriendo en http://localhost:5000');
});

const io = socketIo(server);

// Middleware para verificar el token JWT
const verificarToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });  // Si no hay token, denegamos el acceso
  }

  // Verificamos el token JWT
  jwt.verify(token.split(' ')[1], 'secretaClave', (err, decoded) => {  // Verificamos el token
    if (err) {
      return res.status(403).json({ message: 'Token no válido' });  // Si el token no es válido, denegamos el acceso
    }
    req.usuarioId = decoded.id;  // Añadimos el ID del usuario al request para usarlo en las rutas
    next();  // Llamamos a la siguiente función (la ruta)
  });
};

// Usamos el middleware en las rutas protegidas
app.get('/api/encuestas', verificarToken, async (req, res) => {
  try {
    const encuestas = await Encuesta.find();  // Obtener las encuestas de la base de datos
    res.json(encuestas);  // Responder con las encuestas
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las encuestas' });
  }
});

// Ruta para votar en una encuesta
app.post('/api/votar', verificarToken, async (req, res) => {
  const { encuestaId, opcionIndex } = req.body;

  try {
    // Encontrar la encuesta por ID en la base de datos
    const encuesta = await Encuesta.findById(encuestaId);
    
    // Verificamos si la encuesta existe
    if (!encuesta) {
      return res.status(404).json({ message: 'Encuesta no encontrada' });
    }

    // Incrementar el número de votos de la opción seleccionada
    encuesta.opciones[opcionIndex].votos += 1;

    // Guardar los resultados actualizados en la base de datos
    await encuesta.save();

    // Emitir el nuevo resultado a todos los clientes conectados usando Socket.io
    io.emit('resultadosActualizados', encuesta);

    // Respondemos con la encuesta actualizada
    res.status(200).json(encuesta);
  } catch (error) {
    res.status(500).json({ message: 'Error al votar' });
  }
});

// Ruta para obtener las encuestas sin protección (solo para pruebas)
app.get('/', (req, res) => {
  res.send('API de encuestas funcionando');
});