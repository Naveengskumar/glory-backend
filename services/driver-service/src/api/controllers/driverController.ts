// src/api/controllers/driverController.ts
import { FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient, DocumentType } from '@prisma/client';

const prisma = new PrismaClient();

export async function onboardDriver(req: FastifyRequest, reply: FastifyReply) {
  try {
    // ✅ userId from JWT middleware
    const userId = req.user?.userId;
    if (!userId) return reply.code(401).send({ error: 'Unauthorized' });

    const {
      fullName,
      licenseNo,
      dob,
      address,
      phone,
      email,
      vehicle,
      documents
    } = req.body as {
      fullName: string;
      licenseNo: string;
      dob: string;
      address: string;
      phone: string;
      email: string;
      vehicle: {
        type: string;
        model: string;
        plateNumber: string;
        color?: string;
        capacity?: number;
      };
      documents: {
        type: string;
        url: string;
      }[];
    };

    // ✅ Create Vehicle
    const createdVehicle = await prisma.vehicle.create({
      data: { ...vehicle }
    });

    // ✅ Create Driver Profile
    const driverProfile = await prisma.driverProfile.create({
      data: {
        userId,
        fullName,
        licenseNo,
        dob: new Date(dob),
        address,
        phone,
        email,
        vehicleId: createdVehicle.id,
      }
    });

    // ✅ Create Driver Documents
    await prisma.driverDocument.createMany({
      data: documents.map(doc => ({
        userId,
        type: doc.type as DocumentType,
        url: doc.url,
      }))
    });

    return reply.send({
      message: 'Driver onboarded successfully',
      driverProfileId: driverProfile.id
    });

  } catch (error) {
    console.error('Onboard error:', error);
    return reply.code(500).send({ error: 'Internal Server Error' });
  }
}
export async function getMyDriverProfile(req: FastifyRequest, reply: FastifyReply) {
  const userId = req.user?.userId;

  const profile = await prisma.driverProfile.findUnique({
    where: { userId },
    include: {
      vehicle: true,
      documents: true
    }
  });

  if (!profile) {
    return reply.code(404).send({ error: 'Driver profile not found' });
  }

  reply.send(profile);
}

