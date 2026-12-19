import mongoose from 'mongoose';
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
    if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({ error: 'El formato del ID no es válido' });

    }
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

// Crear una nueva película (POST /api/v1/movies)
export const updateMovie = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({ error: 'El formato del ID no es válido' });
    }
    const updatedMovie = await MovieModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedMovie) {
      return res.status(404).json({ message: 'No movie found by this id' });
    }
    return res.status(200).json(updatedMovie);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Eliminar una película por _id (DELETE /api/v1/movies/:id)
export const deleteMovie = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
  return res.status(400).json({ error: 'El formato del ID no es válido' });
  
    }
    const deletedMovie = await MovieModel.findByIdAndDelete(req.params.id);
    if (!deletedMovie) {
      return res.status(404).json({ message: 'No movie found by this id' });
    }
    return res.status(200).json({ message: 'Movie deleted successfully', movie: deletedMovie });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};
