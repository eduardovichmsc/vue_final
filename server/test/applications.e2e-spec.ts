import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('applications and favorites', () => {
  let ctx: TestContext;
  let fresh: string; // aruzhan@demo.kz has no applications in the seed
  let student: string;
  let employer: string;
  let otherEmployer: string;
  let qaId: number; // open, belongs to employer@demo.kz
  let expiredId: number;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const message = 'I would love to join your team and learn a lot.';

  beforeAll(async () => {
    ctx = await createTestApp();
    fresh = await loginAs(ctx.app, 'aruzhan@demo.kz');
    student = await loginAs(ctx.app, 'student@demo.kz');
    employer = await loginAs(ctx.app, 'employer@demo.kz');
    otherEmployer = await loginAs(ctx.app, 'nomad@demo.kz');
    qaId = (await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'QA Engineer Intern' } })).id;
    expiredId = (await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'Business Intelligence Intern' } })).id;
  });
  afterAll(async () => ctx.close());

  it('student applies once to an open internship', async () => {
    const res = await http().post(`/api/internships/${qaId}/applications`).set(bearer(fresh)).send({ message }).expect(201);
    expect(res.body.status).toBe('PENDING');
    expect(res.body.internship.id).toBe(qaId);
    const again = await http().post(`/api/internships/${qaId}/applications`).set(bearer(fresh)).send({ message }).expect(409);
    expect(again.body.message).toBe('Already applied');
  });

  it('rejects expired, short message, missing internship and non-students', async () => {
    const expired = await http()
      .post(`/api/internships/${expiredId}/applications`)
      .set(bearer(fresh))
      .send({ message })
      .expect(400);
    expect(expired.body.message).toBe('Deadline has passed');
    await http().post(`/api/internships/${qaId}/applications`).set(bearer(student)).send({ message: 'hi' }).expect(400);
    await http().post('/api/internships/99999/applications').set(bearer(fresh)).send({ message }).expect(404);
    await http().post(`/api/internships/${qaId}/applications`).set(bearer(employer)).send({ message }).expect(403);
  });

  it('lists own applications with status counts', async () => {
    const res = await http().get('/api/applications/mine').set(bearer(student)).expect(200);
    expect(res.body.items.length).toBe(4);
    expect(res.body.counts).toEqual({ ALL: 4, PENDING: 2, ACCEPTED: 1, REJECTED: 1 });
    expect(res.body.items[0].internship.company.name).toEqual(expect.any(String));
  });

  it('owner sees applicants, others get 403', async () => {
    const res = await http().get(`/api/internships/${qaId}/applications`).set(bearer(employer)).expect(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].student.fullName).toBe('Aruzhan Nurlanova');
    expect(res.body.items[0].student.studentProfile.university).toBe('KazNU');
    expect(res.body.items[0].student.passwordHash).toBeUndefined();
    await http().get(`/api/internships/${qaId}/applications`).set(bearer(otherEmployer)).expect(403);
    await http().get(`/api/internships/${qaId}/applications`).set(bearer(student)).expect(403);
  });

  it('owner changes status; others cannot', async () => {
    const app = await ctx.prisma.application.findFirstOrThrow({ where: { internshipId: qaId } });
    await http().patch(`/api/applications/${app.id}/status`).set(bearer(otherEmployer)).send({ status: 'ACCEPTED' }).expect(403);
    await http().patch(`/api/applications/${app.id}/status`).set(bearer(employer)).send({ status: 'PENDING' }).expect(400);
    const res = await http()
      .patch(`/api/applications/${app.id}/status`)
      .set(bearer(employer))
      .send({ status: 'ACCEPTED' })
      .expect(200);
    expect(res.body.status).toBe('ACCEPTED');
  });

  it('student withdraws only pending applications', async () => {
    const accepted = await ctx.prisma.application.findFirstOrThrow({ where: { internshipId: qaId } });
    await http().delete(`/api/applications/${accepted.id}`).set(bearer(fresh)).expect(400);

    const mine = await http().get('/api/applications/mine').set(bearer(student)).expect(200);
    const pending = mine.body.items.find((a: { status: string }) => a.status === 'PENDING');
    await http().delete(`/api/applications/${pending.id}`).set(bearer(fresh)).expect(403);
    await http().delete(`/api/applications/${pending.id}`).set(bearer(student)).expect(200);
    await http().delete(`/api/applications/${pending.id}`).set(bearer(student)).expect(404);
  });

  it('favorites are idempotent and removable', async () => {
    await http().post(`/api/favorites/${qaId}`).set(bearer(fresh)).expect(201);
    await http().post(`/api/favorites/${qaId}`).set(bearer(fresh)).expect(201);
    const list = await http().get('/api/favorites').set(bearer(fresh)).expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(qaId);
    expect(list.body[0].favorite).toBe(true);
    await http().delete(`/api/favorites/${qaId}`).set(bearer(fresh)).expect(200);
    const after = await http().get('/api/favorites').set(bearer(fresh)).expect(200);
    expect(after.body).toHaveLength(0);
    await http().post('/api/favorites/99999').set(bearer(fresh)).expect(404);
    await http().get('/api/favorites').set(bearer(employer)).expect(403);
  });
});
