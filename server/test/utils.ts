import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { rmSync } from 'node:fs';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { DEMO_PASSWORD, seedDatabase } from '../prisma/seed-data.js';

export interface TestContext {
  app: INestApplication;
  prisma: PrismaService;
  close: () => Promise<void>;
}

/** One fresh SQLite file per test file: migrated, seeded, deleted on close. */
export async function createTestApp(): Promise<TestContext> {
  const file = `test/tmp/${randomUUID()}.db`;
  const url = `file:./${file}`;
  process.env.DATABASE_URL = url;
  process.env.JWT_SECRET ??= 'test-secret';
  execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' });

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  const prisma = app.get(PrismaService);
  await seedDatabase(prisma);

  return {
    app,
    prisma,
    close: async () => {
      await app.close();
      rmSync(file, { force: true });
    },
  };
}

export async function loginAs(app: INestApplication, email: string): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({ email, password: DEMO_PASSWORD })
    .expect(200);
  return res.body.accessToken;
}
