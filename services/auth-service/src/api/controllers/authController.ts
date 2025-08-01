// src/api/controllers/authController.ts
import { FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcrypt';
import jwt from '../../utils/jwt';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

export async function registerUser(req: FastifyRequest, reply: FastifyReply) {
  const { name, email, phoneNumber, password, role } = req.body as {
    name: string;
    email: string;
    phoneNumber: string;
    password: string;
    role: Role;
  };

  // Check if user exists
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { phoneNumber }] },
  });
  if (existing) return reply.code(400).send({ error: 'User already exists' });

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, phoneNumber, passwordHash, role },
  });

  reply.send({ id: user.id, email: user.email });
}

export async function loginUser(req: FastifyRequest, reply: FastifyReply) {
  const { email, password } = req.body as { email: string; password: string };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return reply.code(404).send({ error: 'User not found' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return reply.code(401).send({ error: 'Invalid password' });

  const token = jwt.generateToken(user.id, user.role);
  reply.send({ token });
}
