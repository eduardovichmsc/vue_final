import bcrypt from 'bcryptjs';
import { createTestApp, TestContext } from './utils.js';

describe('seed data', () => {
  let ctx: TestContext;
  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(async () => ctx.close());

  it('creates demo users with a single admin', async () => {
    expect(await ctx.prisma.user.count()).toBeGreaterThanOrEqual(10);
    const admins = await ctx.prisma.user.findMany({ where: { role: 'ADMIN' } });
    expect(admins).toHaveLength(1);
    expect(admins[0].email).toBe('admin@demo.kz');
  });

  it('creates 15-20 internships, some expired', async () => {
    const count = await ctx.prisma.internship.count();
    expect(count).toBeGreaterThanOrEqual(15);
    expect(count).toBeLessThanOrEqual(20);
    expect(await ctx.prisma.internship.count({ where: { deadline: { lt: new Date() } } })).toBeGreaterThan(0);
  });

  it('creates applications in every status', async () => {
    for (const status of ['PENDING', 'ACCEPTED', 'REJECTED']) {
      expect(await ctx.prisma.application.count({ where: { status } })).toBeGreaterThan(0);
    }
  });

  it('uses the demo password', async () => {
    const student = await ctx.prisma.user.findUniqueOrThrow({ where: { email: 'student@demo.kz' } });
    expect(await bcrypt.compare('password123', student.passwordHash)).toBe(true);
  });
});
