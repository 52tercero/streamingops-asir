import { MovieModel } from '../models/Movie.js';

let memoryDB = [
  { id: '1', title: 'Toy Story', director: 'John Lasseter', year: 1995, genre: ['Animación'] }
];

export const getMovies = async (req, res) => {
  if (process.env.DB_TYPE === 'mongo') {
    const movies = await MovieModel.find();
    return res.status(200).json(movies);
  }
  return res.status(200).json(memoryDB);
};

export const createMovie = async (req, res) => {
  const { title, director, year, genre } = req.body;
  if (!title || !director || !year) {
    return res.status(400).json({ error: '¡Faltan datos de la película!' });
  }

  if (process.env.DB_TYPE === 'mongo') {
    const newMovie = await MovieModel.create({ title, director, year, genre });
    return res.status(201).json(newMovie);
  }

  const newMovie = { id: String(Date.now()), title, director, year, genre: genre || [] };
  memoryDB.push(newMovie);
  return res.status(201).json(newMovie);
};