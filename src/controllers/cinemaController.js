import mongoose from 'mongoose';
import { CinemaModel } from '../models/Cinema.js';
import { MovieModel } from '../models/Movie.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Obtener todos los cines (con filtros opcionales ?location=, ?movieId=, ?movieTitle=)
export const getCinemas = async (req, res) => {
  try {
    const { location, movieId, movieTitle } = req.query;
    const filter = {};

    if (location) {
      filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (movieId) {
      if (!mongoose.Types.ObjectId.isValid(movieId)) {
        return res.status(400).json({ error: 'Invalid movieId format' });
      }
      filter.movies = movieId;
    }

    if (movieTitle) {
      const matchingMovies = await MovieModel.find({
        title: new RegExp(escapeRegex(movieTitle.trim()), 'i')
      }).select('_id');

      const movieIds = matchingMovies.map((movie) => movie._id);
      if (filter.movies) {
        filter.movies = { $in: movieIds.filter((id) => id.toString() === filter.movies.toString()) };
      } else {
        filter.movies = { $in: movieIds };
      }
    }

    const cinemas = await CinemaModel.find(filter).populate('movies');
    return res.status(200).json(cinemas);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// Buscar cines por ubicación
export const getCinemasByLocation = async (req, res) => {
  try {
    const { location } = req.params;
    const cinemas = await CinemaModel.find({
      location: new RegExp(escapeRegex(location.trim()), 'i')
    }).populate('movies');

    if (cinemas.length === 0) {
      return res.status(404).json({ message: 'No cinemas found for this location' });
    }

    return res.status(200).json(cinemas);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Buscar cines por ID de película proyectada
export const getCinemasByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(movieId)) {
      return res.status(400).json({ error: 'Invalid movieId format' });
    }

    const cinemas = await CinemaModel.find({ movies: movieId }).populate('movies');
    if (cinemas.length === 0) {
      return res.status(404).json({ message: 'No cinemas screening this movie' });
    }

    return res.status(200).json(cinemas);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Obtener un cine por _id con sus películas pobladas
export const getCinemaById = async (req, res) => {
  try {
    const cinema = await CinemaModel.findById(req.params.id).populate('movies');
    if (!cinema) {
      return res.status(404).json({ message: 'No cinema found by this id' });
    }
    return res.status(200).json(cinema);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Crear un nuevo cine
export const createCinema = async (req, res) => {
  try {
    const newCinema = await CinemaModel.create(req.body);
    return res.status(201).json(newCinema);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Modificar un cine por _id
export const updateCinema = async (req, res) => {
  try {
    const updatedCinema = await CinemaModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('movies');
    if (!updatedCinema) {
      return res.status(404).json({ message: 'No cinema found by this id' });
    }
    return res.status(200).json(updatedCinema);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Eliminar un cine por _id
export const deleteCinema = async (req, res) => {
  try {
    const deletedCinema = await CinemaModel.findByIdAndDelete(req.params.id);
    if (!deletedCinema) {
      return res.status(404).json({ message: 'No cinema found by this id' });
    }
    return res.status(200).json({ message: 'Cinema deleted successfully', cinema: deletedCinema });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Añadir una película existente a la cartelera de un cine
export const addMovieToCinema = async (req, res) => {
  try {
    const { id, movieId } = req.params;

    const movieExists = await MovieModel.findById(movieId);
    if (!movieExists) {
      return res.status(404).json({ message: 'No movie found by this id' });
    }

    const updatedCinema = await CinemaModel.findByIdAndUpdate(
      id,
      { $addToSet: { movies: movieId } },
      { new: true }
    ).populate('movies');

    if (!updatedCinema) {
      return res.status(404).json({ message: 'No cinema found by this id' });
    }

    return res.status(200).json(updatedCinema);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Quitar una película de la cartelera de un cine
export const removeMovieFromCinema = async (req, res) => {
  try {
    const { id, movieId } = req.params;

    const updatedCinema = await CinemaModel.findByIdAndUpdate(
      id,
      { $pull: { movies: movieId } },
      { new: true }
    ).populate('movies');

    if (!updatedCinema) {
      return res.status(404).json({ message: 'No cinema found by this id' });
    }

    return res.status(200).json(updatedCinema);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};