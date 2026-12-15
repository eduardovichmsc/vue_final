import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('internships', () => {
  let ctx: TestContext;
  let studentToken: string;
  let employerToken: string;
  let otherEmployerToken: string;
  let adminToken: string;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    ctx = await createTestApp();
    studentToken = await loginAs(ctx.app, 'student@demo.kz');
    employerToken = await loginAs(ctx.app, 'employer@demo.kz');
    otherEmployerToken = await loginAs(ctx.app, 'nomad@demo.kz');
    adminToken = await loginAs(ctx.app, 'admin@demo.kz');
  });
  afterAll(async () => ctx.close());

  const validInternship = {
    title: 'Vue Intern for tests',
    description: 'A long enough description of the internship for validation to pass.',
    requirements: ['Git', 'JavaScript'],
    city: 'Almaty',
    format: 'REMOTE',
    field: 'IT',
    paid: true,
    salary: 120000,
    deadline: new Date(Date.now() + 10 * 86400000).toISOString(),
  };

  describe('list', () => {
    it('paginates with defaults, newest first', async () => {
      const total = await ctx.prisma.internship.count();
      const res = await http().get('/api/internships').expect(200);
      expect(res.body.page).toBe(1);
      expect(res.body.limit).toBe(9);
      expect(res.body.items.length).toBeLessThanOrEqual(9);
      expect(res.body.total).toBe(total);
      const dates = res.body.items.map((i: { createdAt: string }) => Date.parse(i.createdAt));
      expect(dates).toEqual([...dates].sort((a, b) => b - a));
      const first = res.body.items[0];
      expect(first.company.name).toEqual(expect.any(String));
      expect(first.requirements).toEqual(expect.any(Array));
      expect(typeof first.isExpired).toBe('boolean');
      expect(typeof first.applicationsCount).toBe('number');
    });

    it('filters by field, search and onlyOpen', async () => {
      const it1 = await http().get('/api/internships?field=IT&limit=50').expect(200);
      expect(it1.body.items.length).toBeGreaterThan(0);
      expect(it1.body.items.every((i: { field: string }) => i.field === 'IT')).toBe(true);

      const search = await http().get('/api/internships?search=flutter').expect(200);
      expect(search.body.items.map((i: { title: string }) => i.title)).toContain('Mobile Developer Intern (Flutter)');

      const byCompany = await http().get('/api/internships?search=orda&limit=50').expect(200);
      expect(byCompany.body.items.length).toBeGreaterThan(0);
      expect(byCompany.body.items.every((i: { company: { name: string } }) => i.company.name === 'Orda Finance Lab')).toBe(true);

      const open = await http().get('/api/internships?onlyOpen=true&limit=50').expect(200);
      expect(open.body.items.every((i: { isExpired: boolean }) => !i.isExpired)).toBe(true);

      const paid = await http().get('/api/internships?paid=false&limit=50').expect(200);
      expect(paid.body.items.every((i: { paid: boolean }) => i.paid === false)).toBe(true);
    });

    it('sorts by salary and deadline', async () => {
      const bySalary = await http().get('/api/internships?sort=salary&paid=true&limit=50').expect(200);
      const salaries = bySalary.body.items.map((i: { salary: number }) => i.salary);
      expect(salaries).toEqual([...salaries].sort((a, b) => b - a));
      const byDeadline = await http().get('/api/internships?sort=deadline&onlyOpen=true&limit=50').expect(200);
      const deadlines = byDeadline.body.items.map((i: { deadline: string }) => Date.parse(i.deadline));
      expect(deadlines).toEqual([...deadlines].sort((a, b) => a - b));
    });

    it('validates the query', async () => {
      await http().get('/api/internships?format=SPACE').expect(400);
      await http().get('/api/internships?page=abc').expect(400);
      await http().get('/api/internships?limit=1000').expect(400);
      const total = await ctx.prisma.internship.count();
      const far = await http().get('/api/internships?page=999').expect(200);
      expect(far.body.items).toEqual([]);
      expect(far.body.total).toBe(total);
    });
  });

  describe('details', () => {
    it('shows student flags', async () => {
      const applied = await ctx.prisma.internship.findFirstOrThrow({
        where: { title: 'Frontend Developer Intern (Vue)' },
      });
      const res = await http().get(`/api/internships/${applied.id}`).set(bearer(studentToken)).expect(200);
      expect(res.body.applied).toBe(true);
      expect(res.body.canApply).toBe(false);
      expect(res.body.applyBlockedReason).toBe('Already applied');

      const fav = await ctx.prisma.internship.findFirstOrThrow({
        where: { title: 'Backend Developer Intern (Node.js)' },
      });
      const favRes = await http().get(`/api/internships/${fav.id}`).set(bearer(studentToken)).expect(200);
      expect(favRes.body.favorite).toBe(true);
      expect(favRes.body.canApply).toBe(true);
      expect(favRes.body.applyBlockedReason).toBeNull();
    });

    it('blocks expired internships', async () => {
      const expired = await ctx.prisma.internship.findFirstOrThrow({
        where: { title: 'Business Intelligence Intern' },
      });
      const res = await http().get(`/api/internships/${expired.id}`).set(bearer(studentToken)).expect(200);
      expect(res.body.isExpired).toBe(true);
      expect(res.body.canApply).toBe(false);
      expect(res.body.applyBlockedReason).toBe('Deadline has passed');
    });

    it('hides student flags from guests and returns 404 for missing', async () => {
      const any = await ctx.prisma.internship.findFirstOrThrow();
      const res = await http().get(`/api/internships/${any.id}`).expect(200);
      expect(res.body).not.toHaveProperty('applied');
      await http().get('/api/internships/99999').expect(404);
      await http().get('/api/internships/abc').expect(400);
    });
  });

  describe('employer CRUD', () => {
    it('creates for own company and validates', async () => {
      const res = await http().post('/api/internships').set(bearer(employerToken)).send(validInternship).expect(201);
      const company = await ctx.prisma.company.findFirstOrThrow({ where: { name: 'Steppe Soft' } });
      expect(res.body.company.id).toBe(company.id);
      expect(res.body.requirements).toEqual(['Git', 'JavaScript']);

      const { title: _t, ...noTitle } = validInternship;
      await http().post('/api/internships').set(bearer(employerToken)).send(noTitle).expect(400);
      await http()
        .post('/api/internships')
        .set(bearer(employerToken))
        .send({ ...validInternship, paid: true, salary: undefined })
        .expect(400);
      await http().post('/api/internships').set(bearer(studentToken)).send(validInternship).expect(403);
      await http().post('/api/internships').send(validInternship).expect(401);
    });

    it('lists own internships with counts', async () => {
      const res = await http().get('/api/internships/mine').set(bearer(employerToken)).expect(200);
      expect(res.body.items.length).toBeGreaterThan(0);
      expect(res.body.items.every((i: { company: { name: string } }) => i.company.name === 'Steppe Soft')).toBe(true);
      const vue = res.body.items.find((i: { title: string }) => i.title === 'Frontend Developer Intern (Vue)');
      expect(vue.applicationsCount).toBe(2);
      await http().get('/api/internships/mine').set(bearer(studentToken)).expect(403);
    });

    it('only the owner can edit; owner or admin can delete', async () => {
      const created = await http().post('/api/internships').set(bearer(employerToken)).send(validInternship).expect(201);
      const id = created.body.id;
      await http().patch(`/api/internships/${id}`).set(bearer(otherEmployerToken)).send({ title: 'Hacked title' }).expect(403);
      await http().delete(`/api/internships/${id}`).set(bearer(otherEmployerToken)).expect(403);
      const patched = await http()
        .patch(`/api/internships/${id}`)
        .set(bearer(employerToken))
        .send({ title: 'Renamed internship' })
        .expect(200);
      expect(patched.body.title).toBe('Renamed internship');
      await http().delete(`/api/internships/${id}`).set(bearer(employerToken)).expect(204);
      await http().get(`/api/internships/${id}`).expect(404);

      const other = await ctx.prisma.internship.findFirstOrThrow({ where: { company: { name: 'Nomad Analytics' } } });
      await http().delete(`/api/internships/${other.id}`).set(bearer(adminToken)).expect(204);
    });
  });

  it('PATCH validates salary and deadline like create', async () => {
    const created = await http().post('/api/internships').set(bearer(employerToken)).send(validInternship).expect(201);
    const id = created.body.id;
    await http().patch(`/api/internships/${id}`).set(bearer(employerToken)).send({ salary: -5 }).expect(400);
    await http()
      .patch(`/api/internships/${id}`)
      .set(bearer(employerToken))
      .send({ deadline: new Date(Date.now() - 86400000).toISOString() })
      .expect(400);
    const unchanged = await http().get(`/api/internships/${id}`).expect(200);
    expect(unchanged.body.salary).toBe(120000);
  });

  it('company page lists its internships', async () => {
    const company = await ctx.prisma.company.findFirstOrThrow({ where: { name: 'Orda Finance Lab' } });
    const res = await http().get(`/api/companies/${company.id}`).expect(200);
    expect(res.body.name).toBe('Orda Finance Lab');
    expect(res.body.internships.length).toBeGreaterThan(0);
    await http().get('/api/companies/99999').expect(404);
  });

  it('stats returns counters', async () => {
    const res = await http().get('/api/stats').expect(200);
    for (const key of ['internships', 'openInternships', 'companies', 'students', 'applications']) {
      expect(res.body[key]).toBeGreaterThanOrEqual(0);
    }
    expect(res.body.openInternships).toBeLessThanOrEqual(res.body.internships);
    expect(res.body.companies).toBeGreaterThan(0);
  });
});
