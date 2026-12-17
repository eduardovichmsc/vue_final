import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('ready filters and stats for the client', () => {
  let ctx: TestContext;
  let student: string;
  let employer: string;
  let admin: string;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    ctx = await createTestApp();
    student = await loginAs(ctx.app, 'student@demo.kz');
    employer = await loginAs(ctx.app, 'employer@demo.kz');
    admin = await loginAs(ctx.app, 'admin@demo.kz');
  });

  afterAll(async () => ctx.close());

  it('my applications come with filter options built from the counts', async () => {
    const res = await http().get('/api/applications/mine').set(bearer(student)).expect(200);
    const { counts } = res.body;
    expect(res.body.filters).toEqual([
      { value: 'ALL', label: `All (${counts.ALL})`, count: counts.ALL },
      { value: 'PENDING', label: `Under review (${counts.PENDING})`, count: counts.PENDING },
      { value: 'ACCEPTED', label: `Accepted (${counts.ACCEPTED})`, count: counts.ACCEPTED },
      { value: 'REJECTED', label: `Rejected (${counts.REJECTED})`, count: counts.REJECTED },
    ]);
  });

  it('withdrawing returns the new filters too', async () => {
    const internship = await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'QA Engineer Intern' } });
    const app = await http()
      .post(`/api/internships/${internship.id}/applications`)
      .set(bearer(student))
      .send({ message: 'I would like to join your QA team.' })
      .expect(201);
    const before = (await http().get('/api/applications/mine').set(bearer(student))).body.counts;
    const res = await http().delete(`/api/applications/${app.body.id}`).set(bearer(student)).expect(200);
    expect(res.body.filters[0]).toEqual({ value: 'ALL', label: `All (${before.ALL - 1})`, count: before.ALL - 1 });
    expect(res.body.filters[1].count).toBe(before.PENDING - 1);
  });

  it('applicants come with filter options', async () => {
    const mine = await http().get('/api/internships/mine').set(bearer(employer)).expect(200);
    const id = mine.body.items[0].id;
    const res = await http().get(`/api/internships/${id}/applications`).set(bearer(employer)).expect(200);
    expect(res.body.filters.map((f: { value: string }) => f.value)).toEqual(['ALL', 'PENDING', 'ACCEPTED', 'REJECTED']);
    expect(res.body.filters[0].count).toBe(res.body.counts.ALL);
  });

  describe('admin users', () => {
    it('come with role filter options', async () => {
      const res = await http().get('/api/admin/users').set(bearer(admin)).expect(200);
      const { counts } = res.body;
      expect(res.body.filters).toEqual([
        { value: 'ALL', label: `All (${counts.ALL})`, count: counts.ALL },
        { value: 'STUDENT', label: `Students (${counts.STUDENT})`, count: counts.STUDENT },
        { value: 'EMPLOYER', label: `Employers (${counts.EMPLOYER})`, count: counts.EMPLOYER },
        { value: 'ADMIN', label: `Admins (${counts.ADMIN})`, count: counts.ADMIN },
      ]);
    });

    it('accept the filter form as it is: role=ALL and an empty search mean no filter', async () => {
      const all = await http().get('/api/admin/users?limit=50').set(bearer(admin)).expect(200);
      const res = await http().get('/api/admin/users?role=ALL&search=&limit=50').set(bearer(admin)).expect(200);
      expect(res.body.total).toBe(all.body.total);
    });

    it('trim the search', async () => {
      const plain = await http().get('/api/admin/users?search=aruzhan').set(bearer(admin)).expect(200);
      const spaced = await http().get('/api/admin/users?search=%20%20aruzhan%20').set(bearer(admin)).expect(200);
      expect(spaced.body.total).toBe(plain.body.total);
      expect(plain.body.total).toBeGreaterThan(0);
    });
  });

  it('stats come as ready label and value items', async () => {
    const res = await http().get('/api/stats').expect(200);
    expect(res.body.items).toEqual([
      { label: 'Open internships', value: res.body.openInternships },
      { label: 'Companies', value: res.body.companies },
      { label: 'Students', value: res.body.students },
      { label: 'Applications sent', value: res.body.applications },
    ]);
  });
});
