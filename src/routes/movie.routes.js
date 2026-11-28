import { Router } from 'express';
import {
  getMovies,
  getMovieById,
  getMovieByTitle,
  getMoviesByGenre,
  getMoviesByYear,
  createMovie,
  updateMovie,
  deleteMovie
} from '../controllers/movieController.js';

const router = Router();

// Consultas (GET)
router.get('/movies', getMovies);
router.get('/movies/id/:id', getMovieById);
router.get('/movies/title/:title', getMovieByTitle);
router.get('/movies/genre/:genre', getMoviesByGenre);
router.get('/movies/year/:year', getMoviesByYear);

// Escritura y borrado (POST, PUT, DELETE)
router.post('/movies', createMovie);
router.put('/movies/:id', updateMovie);
router.delete('/movies/:id', deleteMovie);

export default router;