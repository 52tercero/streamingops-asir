import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    director: { type: String, required: true },
    year: { type: Number },
    genre: { type: String, required: true }
  },
  {
    timestamps: true
  }
);

export const MovieModel = mongoose.model('Movie', movieSchema);