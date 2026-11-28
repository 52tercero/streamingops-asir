import mongoose from 'mongoose';

const cinemaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre del cine es obligatorio'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'La ubicación del cine es obligatoria'],
      trim: true
    },
    screens: {
      type: Number,
      default: 1,
      min: [1, 'Debe tener al menos 1 sala']
    },
    movies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie'
      }
    ]
  },
  {
    timestamps: true
  }
);

export const CinemaModel = mongoose.model('Cinema', cinemaSchema);