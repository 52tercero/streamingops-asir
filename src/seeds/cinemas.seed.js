import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { CinemaModel } from '../models/Cinema.js';
import { MovieModel } from '../models/Movie.js';

dotenv.config();

const cinemasData = [
  {
    name: 'Cines Gran Vía',
    location: 'Madrid',
    screens: 8,
    movieTitles: ['The Matrix', 'Dune: Parte Dos']
  },
  {
    name: 'Multicines Meridiano',
    location: 'Santa Cruz de Tenerife',
    screens: 10,
    movieTitles: ['The Matrix']
  },
  {
    name: 'Cines Yelmo Las Arenas',
    location: 'Las Palmas de Gran Canaria',
    screens: 12,
    movieTitles: ['Dune: Parte Dos']
  }
];

const seedCinemas = async () => {
  try {
    await connectDB();

    await CinemaModel.deleteMany();

    const documentsToInsert = [];

    for (const cinema of cinemasData) {
      const foundMovies = await MovieModel.find({
        title: { $in: cinema.movieTitles }
      });

      documentsToInsert.push({
        name: cinema.name,
        location: cinema.location,
        screens: cinema.screens,
        movies: foundMovies.map((movie) => movie._id)
      });
    }

    const inserted = await CinemaModel.insertMany(documentsToInsert);
    console.log(`✅ Seed de cines completado: ${inserted.length} cines insertados.`);
  } catch (err) {
    console.error('❌ Error al ejecutar el seed de cines:', err.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedCinemas();