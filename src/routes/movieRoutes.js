import { Router } from 'express';
import {
  getMovies,
  getMovieById,
  getMovieByTitle,
  getMoviesByGenre,
  getMoviesByYear,
  createMovie
} from '../controllers/movieController.js';

const router = Router();

router.get('/movies', getMovies);
router.get('/movies/id/:id', getMovieById);
router.get('/movies/title/:title', getMovieByTitle);
router.get('/movies/genre/:genre', getMoviesByGenre);
router.get('/movies/year/:year', getMoviesByYear);
router.post('/movies', createMovie);

export default router;
