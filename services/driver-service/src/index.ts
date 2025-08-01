import Fastify from 'fastify';
import dotenv from 'dotenv';
import { onboardDriver } from './api/controllers/driverController';
import { getMyDriverProfile } from './api/controllers/driverController';
import { verifyJWT } from './utils/jwt';

dotenv.config();
const app = Fastify({ logger: true });

app.addHook('onRequest', async (request, reply) => {
  // Skip public routes manually
  if (request.raw.url?.startsWith('/health')) return;

  await verifyJWT(request, reply);
});


app.get('/health', async () => ({ status: 'ok' }));
app.post('/driver/onboard', onboardDriver);
app.get('/driver/me', getMyDriverProfile);

app.listen({ port: Number(process.env.PORT) || 3002 }, err => {
  if (err) throw err;
  console.log('🚀 Driver Service running');
});
