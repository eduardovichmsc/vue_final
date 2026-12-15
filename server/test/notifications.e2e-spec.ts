import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('decision message and notifications', () => {
  let ctx: TestContext;
  let student: string;
  let employer: string;
  let otherEmployer: string;
  let qaId: number;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    ctx = await createTestApp();
    await ctx.prisma.notification.deleteMany();
    student = await loginAs(ctx.app, 'aruzhan@demo.kz');
    employer = await loginAs(ctx.app, 'employer@demo.kz');
    otherEmployer = await loginAs(ctx.app, 'nomad@demo.kz');
    qaId = (await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'QA Engineer Intern' } })).id;
  });
  afterAll(async () => ctx.close());

  it('requires a token', async () => {
    await http().get('/api/notifications').expect(401);
  });

  it('a new application notifies the employer who owns the internship', async () => {
    await http()
      .post(`/api/internships/${qaId}/applications`)
      .set(bearer(student))
      .send({ message: 'I would love to join your team and learn a lot.' })
      .expect(201);

    const res = await http().get('/api/notifications').set(bearer(employer)).expect(200);
    expect(res.body.unreadCount).toBe(1);
    expect(res.body.items[0].text).toBe('Aruzhan Nurlanova applied to QA Engineer Intern');
    expect(res.body.items[0].link).toBe(`/employer/internships/${qaId}/applicants`);
    expect(res.body.items[0].read).toBe(false);

    const other = await http().get('/api/notifications').set(bearer(otherEmployer)).expect(200);
    expect(other.body.unreadCount).toBe(0);
  });

  it('a decision stores the employer message and notifies the student', async () => {
    const app = await ctx.prisma.application.findFirstOrThrow({ where: { internshipId: qaId, student: { email: 'aruzhan@demo.kz' } } });
    const response = 'Interview on Monday at 14:00, Abay 10, office 5.';
    const updated = await http()
      .patch(`/api/applications/${app.id}/status`)
      .set(bearer(employer))
      .send({ status: 'ACCEPTED', response })
      .expect(200);
    expect(updated.body.response).toBe(response);
    expect(updated.body.decidedAt).toBeTruthy();

    const mine = await http().get('/api/applications/mine').set(bearer(student)).expect(200);
    expect(mine.body.items.find((a: { id: number }) => a.id === app.id).response).toBe(response);

    const res = await http().get('/api/notifications').set(bearer(student)).expect(200);
    expect(res.body.unreadCount).toBe(1);
    expect(res.body.items[0].text).toBe('Steppe Soft accepted your application to QA Engineer Intern');
    expect(res.body.items[0].link).toBe('/student/applications');
  });

  it('a decision without a message clears the previous one; too long message is 400', async () => {
    const app = await ctx.prisma.application.findFirstOrThrow({ where: { internshipId: qaId, student: { email: 'aruzhan@demo.kz' } } });
    const res = await http().patch(`/api/applications/${app.id}/status`).set(bearer(employer)).send({ status: 'REJECTED' }).expect(200);
    expect(res.body.response).toBeNull();
    await http()
      .patch(`/api/applications/${app.id}/status`)
      .set(bearer(employer))
      .send({ status: 'REJECTED', response: 'x'.repeat(1001) })
      .expect(400);
  });

  it('marks one or all as read, only own notifications', async () => {
    const list = await http().get('/api/notifications').set(bearer(student)).expect(200);
    const id = list.body.items[0].id;
    await http().patch(`/api/notifications/${id}/read`).set(bearer(employer)).expect(404);
    await http().patch(`/api/notifications/${id}/read`).set(bearer(student)).expect(204);
    const after = await http().get('/api/notifications').set(bearer(student)).expect(200);
    expect(after.body.items.find((n: { id: number }) => n.id === id).read).toBe(true);
    expect(after.body.unreadCount).toBe(after.body.items.filter((n: { read: boolean }) => !n.read).length);

    await http().patch('/api/notifications/read-all').set(bearer(student)).expect(204);
    const all = await http().get('/api/notifications').set(bearer(student)).expect(200);
    expect(all.body.unreadCount).toBe(0);
  });

  it('notifications older than 14 days are deleted', async () => {
    const user = await ctx.prisma.user.findUniqueOrThrow({ where: { email: 'aruzhan@demo.kz' } });
    const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);
    const old = await ctx.prisma.notification.create({
      data: { userId: user.id, text: 'old', link: '/', createdAt: daysAgo(15) },
    });
    const recent = await ctx.prisma.notification.create({
      data: { userId: user.id, text: 'recent', link: '/', createdAt: daysAgo(13) },
    });

    const res = await http().get('/api/notifications').set(bearer(student)).expect(200);
    const ids = res.body.items.map((n: { id: number }) => n.id);
    expect(ids).not.toContain(old.id);
    expect(ids).toContain(recent.id);
    expect(await ctx.prisma.notification.findUnique({ where: { id: old.id } })).toBeNull();
  });

  it('withdrawing notifies the employer', async () => {
    const dana = await loginAs(ctx.app, 'dana@demo.kz');
    const created = await http()
      .post(`/api/internships/${qaId}/applications`)
      .set(bearer(dana))
      .send({ message: 'I would love to join your team and learn a lot.' })
      .expect(201);
    await http().delete(`/api/applications/${created.body.id}`).set(bearer(dana)).expect(200);
    const res = await http().get('/api/notifications').set(bearer(employer)).expect(200);
    expect(res.body.items[0].text).toBe('Dana Akhmetova withdrew the application to QA Engineer Intern');
  });
});
