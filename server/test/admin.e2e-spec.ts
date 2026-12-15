import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('admin', () => {
  let ctx: TestContext;
  let admin: string;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    ctx = await createTestApp();
    admin = await loginAs(ctx.app, 'admin@demo.kz');
  });
  afterAll(async () => ctx.close());

  it('lists users with counts', async () => {
    const res = await http().get('/api/admin/users?limit=50').set(bearer(admin)).expect(200);
    expect(res.body.items.length).toBe(await ctx.prisma.user.count());
    const employer = res.body.items.find((u: { email: string }) => u.email === 'employer@demo.kz');
    expect(employer.internshipsCount).toBe(5);
    const student = res.body.items.find((u: { email: string }) => u.email === 'student@demo.kz');
    expect(student.applicationsCount).toBe(4);
    expect(student.passwordHash).toBeUndefined();
  });

  it('only admins can use admin endpoints', async () => {
    const student = await loginAs(ctx.app, 'student@demo.kz');
    await http().get('/api/admin/users').set(bearer(student)).expect(403);
    await http().get('/api/admin/users').expect(401);
  });

  it('cannot delete self', async () => {
    const me = await ctx.prisma.user.findUniqueOrThrow({ where: { email: 'admin@demo.kz' } });
    await http().delete(`/api/admin/users/${me.id}`).set(bearer(admin)).expect(400);
  });

  it('deleting an employer removes their company and internships', async () => {
    const before = (await http().get('/api/internships').expect(200)).body.total;
    const employer = await ctx.prisma.user.findUniqueOrThrow({ where: { email: 'nomad@demo.kz' }, include: { company: true } });
    const own = await ctx.prisma.internship.count({ where: { companyId: employer.company!.id } });
    await http().delete(`/api/admin/users/${employer.id}`).set(bearer(admin)).expect(204);
    const after = (await http().get('/api/internships').expect(200)).body.total;
    expect(after).toBe(before - own);
    expect(await ctx.prisma.company.count({ where: { id: employer.company!.id } })).toBe(0);
    await http().delete(`/api/admin/users/${employer.id}`).set(bearer(admin)).expect(404);
  });

  it('a deleted user token stops working', async () => {
    const token = await loginAs(ctx.app, 'arman@demo.kz');
    const arman = await ctx.prisma.user.findUniqueOrThrow({ where: { email: 'arman@demo.kz' } });
    await http().delete(`/api/admin/users/${arman.id}`).set(bearer(admin)).expect(204);
    await http().get('/api/auth/me').set(bearer(token)).expect(401);
    expect(await ctx.prisma.application.count({ where: { studentId: arman.id } })).toBe(0);
  });
});
