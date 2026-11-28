import { Router } from 'express';
import {
  getCinemas,
  getCinemasByLocation,
  getCinemasByMovie,
  getCinemaById,
  createCinema,
  updateCinema,
  deleteCinema,
  addMovieToCinema,
  removeMovieFromCinema
} from '../controllers/cinemaController.js';

const router = Router();

router.get('/cinemas', getCinemas);
router.get('/cinemas/location/:location', getCinemasByLocation);
router.get('/cinemas/movie/:movieId', getCinemasByMovie);
router.get('/cinemas/:id', getCinemaById);
router.post('/cinemas', createCinema);
router.put('/cinemas/:id', updateCinema);
router.delete('/cinemas/:id', deleteCinema);
router.put('/cinemas/:id/movies/:movieId', addMovieToCinema);
router.delete('/cinemas/:id/movies/:movieId', removeMovieFromCinema);

export default router;