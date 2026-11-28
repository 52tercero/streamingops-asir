import mongoose from 'mongoose';

export async function connectDB() {
  const dbType = process.env.DB_TYPE || 'memory';

  if (dbType === 'mongo') {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ ¡Conectado a la nevera MongoDB!');
  } else {
    console.log('🧠 Usando la memoria del camarero (sin nevera).');
  }
}