const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Ajusta esta ruta según dónde creaste auth.routes.js
const authRoutes = require('./routes/auth.routes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Aquí van tus demás rutas existentes, por ejemplo:
// app.use('/api/productos', productosRoutes);

app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});