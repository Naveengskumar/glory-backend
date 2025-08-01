// src/index.ts
import Fastify from 'fastify';
import dotenv from 'dotenv';
import { registerUser, loginUser } from './api/controllers/authController';

dotenv.config();
const app = Fastify({ logger: true });

app.get('/health', async () => ({ status: 'ok' }));
app.post('/register', registerUser);
app.post('/login', loginUser);

app.listen({ port: Number(process.env.PORT) || 3001 }, err => {
  if (err) throw err;
  console.log('🚀 Auth Service running');
});
