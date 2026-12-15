import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('avatars by URL', () => {
  let ctx: TestContext;
  let student: string;
  let employer: string;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const studentAvatar = 'https://i.pravatar.cc/150?img=5';
  const logo = 'https://example.com/steppe-soft.png';

  beforeAll(async () => {
    ctx = await createTestApp();
    student = await loginAs(ctx.app, 'student@demo.kz');
    employer = await loginAs(ctx.app, 'employer@demo.kz');
  });
  afterAll(async () => ctx.close());

  it('a user sets an avatar URL and gets it back from /auth/me', async () => {
    const res = await http().patch('/api/users/me').set(bearer(student)).send({ avatarUrl: studentAvatar }).expect(200);
    expect(res.body.avatarUrl).toBe(studentAvatar);
    const me = await http().get('/api/auth/me').set(bearer(student)).expect(200);
    expect(me.body.avatarUrl).toBe(studentAvatar);
  });

  it('only http(s) links are accepted', async () => {
    for (const avatarUrl of ['not a url', 'javascript:alert(1)', 'ftp://example.com/a.png', `https://example.com/${'a'.repeat(600)}.png`]) {
      await http().patch('/api/users/me').set(bearer(student)).send({ avatarUrl }).expect(400);
    }
  });

  it("employers see the student's avatar among applicants", async () => {
    const app = await ctx.prisma.application.findFirstOrThrow({
      where: { student: { email: 'student@demo.kz' }, internship: { company: { owner: { email: 'employer@demo.kz' } } } },
    });
    const res = await http().get(`/api/internships/${app.internshipId}/applications`).set(bearer(employer)).expect(200);
    expect(res.body.items.find((a: { id: number }) => a.id === app.id).student.avatarUrl).toBe(studentAvatar);
  });

  it("an employer's avatar is the company logo in the catalog and on the company page", async () => {
    await http().patch('/api/users/me').set(bearer(employer)).send({ avatarUrl: logo }).expect(200);
    const list = await http().get('/api/internships?search=QA').expect(200);
    expect(list.body.items[0].company.logoUrl).toBe(logo);
    const companyId = list.body.items[0].company.id;
    const company = await http().get(`/api/companies/${companyId}`).expect(200);
    expect(company.body.logoUrl).toBe(logo);
    expect(company.body.internships[0].company.logoUrl).toBe(logo);
  });

  it('null removes the avatar', async () => {
    const res = await http().patch('/api/users/me').set(bearer(student)).send({ avatarUrl: null }).expect(200);
    expect(res.body.avatarUrl).toBeNull();
  });
});
