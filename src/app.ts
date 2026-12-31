import Fastify, { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import { calculateQuote } from './domain/pricing';
import { Appointment } from './entities/Appointment';
import { Member } from './entities/Member';
import { createDataSource } from './infra/data-source';
import { hashPassword, parseBasicAuth, verifyPassword } from './infra/auth';

export interface AppOptions {
  now?: () => Date;
  staffAccounts?: Array<{ name: string; password: string }>;
}

const registrationSchema = z.object({
  phone: z.string().regex(/^1\d{10}$/),
  password: z.string().min(6),
});

const appointmentSchema = z.object({
  appointmentAt: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
  serviceCode: z.enum(['basic', 'deluxe', 'medicated']),
  pet: z.object({
    species: z.enum(['cat', 'dog']),
    weightKg: z.number().positive(),
    contraindications: z.string().min(1),
  }),
  addonCodes: z.array(z.enum(['nail', 'ear', 'paw'])).max(3),
  declaration: z.string().min(1),
});

export async function createApp(
  database = ':memory:',
  options: AppOptions = {},
): Promise<FastifyInstance> {
  const ds = createDataSource(database);
  await ds.initialize();

  const app = Fastify();
  const clock = options.now ?? (() => new Date());
  const staffAccounts = options.staffAccounts ?? [];

  const authenticateOwner = async (header: string | undefined): Promise<Member | null> => {
    const credentials = parseBasicAuth(header);
    if (!credentials) return null;
    const member = await ds.getRepository(Member).findOne({
      where: { phone: credentials.username },
    });
    if (
      !member ||
      !(await verifyPassword(credentials.password, member.passwordSalt, member.passwordHash))
    ) {
      return null;
    }
    return member;
  };

  const authenticateStaff = (
    header: string | undefined,
  ): { name: string } | null => {
    const credentials = parseBasicAuth(header);
    if (!credentials) return null;
    return (
      staffAccounts.find(
        (staff) =>
          staff.name === credentials.username && staff.password === credentials.password,
      ) ?? null
    );
  };

  app.post('/api/owners/register', async (request, reply) => {
    const parsed = registrationSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ reason: 'invalid_registration' });
    }

    const members = ds.getRepository(Member);
    const existing = await members.findOne({ where: { phone: parsed.data.phone } });
    if (existing) {
      return reply.code(409).send({ reason: 'phone_already_registered' });
    }

    const password = await hashPassword(parsed.data.password);
    const member = members.create({
      id: crypto.randomUUID(),
      phone: parsed.data.phone,
      passwordSalt: password.salt,
      passwordHash: password.hash,
    });
    await members.save(member);
    return reply.code(201).send({ memberId: member.id, role: 'owner' });
  });

  app.get('/api/me', async (request, reply) => {
    const member = await authenticateOwner(request.headers.authorization);
    if (member) return reply.code(200).send({ memberId: member.id, role: 'owner' });
    const staff = authenticateStaff(request.headers.authorization);
    if (staff) return reply.code(200).send({ staffName: staff.name, role: 'staff' });
    return reply.code(401).send({ reason: 'unauthorized' });
  });

  app.post('/api/appointments', async (request, reply) => {
    const owner = await authenticateOwner(request.headers.authorization);
    if (!owner) {
      if (authenticateStaff(request.headers.authorization)) {
        return reply.code(403).send({ reason: 'forbidden' });
      }
      return reply.code(401).send({ reason: 'unauthorized' });
    }

    const parsed = appointmentSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ reason: 'invalid_appointment' });
    }

    const nowMs = clock().getTime();
    const appointmentMs = Date.parse(parsed.data.appointmentAt);
    if (appointmentMs - nowMs < 24 * 60 * 60 * 1000) {
      return reply.code(400).send({ reason: 'less_than_24_hours' });
    }

    const quote = calculateQuote({
      serviceCode: parsed.data.serviceCode,
      species: parsed.data.pet.species,
      weightKg: parsed.data.pet.weightKg,
      addonCodes: parsed.data.addonCodes,
    });
    const appointmentAt = new Date(appointmentMs).toISOString();
    const appointments = ds.getRepository(Appointment);
    const appointment = appointments.create({
      id: crypto.randomUUID(),
      memberId: owner.id,
      appointmentAt,
      status: 'pending',
      serviceCode: parsed.data.serviceCode,
      species: parsed.data.pet.species,
      weightKg: parsed.data.pet.weightKg,
      contraindications: parsed.data.pet.contraindications,
      declaration: parsed.data.declaration,
      addonCodes: parsed.data.addonCodes,
      basePriceCents: quote.basePriceCents,
      addonsPriceCents: quote.addonsPriceCents,
      totalCents: quote.totalCents,
      discountApplied: false,
    });
    await appointments.save(appointment);
    const occupied = await appointments.count({ where: { appointmentAt } });

    return reply.code(201).send({
      id: appointment.id,
      status: appointment.status,
      quote: {
        basePriceCents: quote.basePriceCents,
        addonsPriceCents: quote.addonsPriceCents,
        totalCents: quote.totalCents,
        discountApplied: false,
      },
      slotRemaining: Math.max(0, 2 - occupied),
    });
  });

  app.get('/api/appointments/:id', async (request, reply) => {
    const owner = await authenticateOwner(request.headers.authorization);
    if (!owner) return reply.code(401).send({ reason: 'unauthorized' });

    const { id } = request.params as { id: string };
    const appointment = await ds.getRepository(Appointment).findOne({ where: { id } });
    if (!appointment) return reply.code(404).send({ reason: 'appointment_not_found' });
    if (appointment.memberId !== owner.id) {
      return reply.code(403).send({ reason: 'forbidden' });
    }
    return reply.code(200).send({
      id: appointment.id,
      status: appointment.status,
      quote: {
        basePriceCents: appointment.basePriceCents,
        addonsPriceCents: appointment.addonsPriceCents,
        totalCents: appointment.totalCents,
        discountApplied: appointment.discountApplied,
      },
    });
  });

  app.addHook('onClose', async () => {
    await ds.destroy();
  });

  return app;
}
