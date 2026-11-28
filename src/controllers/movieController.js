import { MovieModel } from '../models/Movie.js';

export const getMovies = async (req, res) => {
  try {
    const movies = await MovieModel.find();
    return res.status(200).json(movies);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const getMovieById = async (req, res) => {
  try {
    const movie = await MovieModel.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'No movie found by this id' });
    return res.status(200).json(movie);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const getMovieByTitle = async (req, res) => {
  try {
    const movies = await MovieModel.find({ title: req.params.title });
    return res.status(200).json(movies);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const getMoviesByGenre = async (req, res) => {
  try {
    const movies = await MovieModel.find({ genre: req.params.genre });
    return res.status(200).json(movies);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const getMoviesByYear = async (req, res) => {
  try {
    const movies = await MovieModel.find({ year: { $gt: Number(req.params.year) } });
    return res.status(200).json(movies);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

export const createMovie = async (req, res) => {
  try {
    const newMovie = await MovieModel.create(req.body);
    return res.status(201).json(newMovie);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};
