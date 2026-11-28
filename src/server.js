import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import movieRoutes from './routes/movie.routes.js';
import cinemaRoutes from './routes/cinema.routes.js';

dotenv.config();
const app = express();
app.use(express.json());

app.use('/api/v1', movieRoutes);
app.use('/api/v1', cinemaRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: '¡Todo perfecto!', restaurante: process.env.HOSTNAME || 'local' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  connectDB();
  console.log(`🚀 Restaurante abierto en el puerto ${PORT}`);
});
