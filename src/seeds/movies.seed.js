import mongoose from 'mongoose';
import { MovieModel } from '../models/Movie.js';

const movies = [
  { title: 'The Matrix', director: 'Hermanas Wachowski', year: 1999, genre: 'Acción' },
  { title: 'The Matrix Reloaded', director: 'Hermanas Wachowski', year: 2003, genre: 'Acción' },
  { title: 'Buscando a Nemo', director: 'Andrew Stanton', year: 2003, genre: 'Animación' },
  { title: 'Buscando a Dory', director: 'Andrew Stanton', year: 2016, genre: 'Animación' },
  { title: 'Interestelar', director: 'Christopher Nolan', year: 2014, genre: 'Ciencia ficción' },
  { title: '50 primeras citas', director: 'Peter Segal', year: 2004, genre: 'Comedia romántica' }
];

const mongoUri = process.env.MONGO_URI || 'mongodb://nevera:27017/movies_db';

mongoose
  .connect(mongoUri)
  .then(async () => {
    const allMovies = await MovieModel.find();
    if (allMovies.length) {
      await MovieModel.collection.drop();
    }
  })
  .then(async () => {
    await MovieModel.insertMany(movies);
    console.log('✅ Semilla cargada: 6 películas insertadas en MongoDB');
  })
  .catch((err) => console.error('❌ Error cargando semilla:', err))
  .finally(() => mongoose.disconnect());