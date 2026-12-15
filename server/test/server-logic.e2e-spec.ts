import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('logic owned by the server', () => {
  let ctx: TestContext;
  let student: string;
  let employer: string;
  let otherEmployer: string;
  let admin: string;
  let qaId: number;
  let vueId: number;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const DAY = 24 * 60 * 60 * 1000;

  beforeAll(async () => {
    ctx = await createTestApp();
    student = await loginAs(ctx.app, 'student@demo.kz');
    employer = await loginAs(ctx.app, 'employer@demo.kz');
    otherEmployer = await loginAs(ctx.app, 'nomad@demo.kz');
    admin = await loginAs(ctx.app, 'admin@demo.kz');
    qaId = (await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'QA Engineer Intern' } })).id;
    vueId = (await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'Frontend Developer Intern (Vue)' } })).id;
  });
  afterAll(async () => ctx.close());

  describe('options', () => {
    it('returns every select list with labels', async () => {
      const res = await http().get('/api/options').expect(200);
      expect(res.body.formats).toContainEqual({ value: 'ONSITE', label: 'On-site' });
      expect(res.body.fields).toContainEqual({ value: 'IT', label: 'IT' });
      expect(res.body.cities).toContainEqual({ value: 'Almaty', label: 'Almaty' });
      expect(res.body.sorts).toContainEqual({ value: 'deadline', label: 'Deadline soon' });
      expect(res.body.statuses).toContainEqual({ value: 'PENDING', label: 'Under review' });
    });

    it('a city outside the list is rejected', async () => {
      await http().get('/api/internships?city=Paris').expect(400);
      await http().patch(`/api/internships/${qaId}`).set(bearer(employer)).send({ city: 'Paris' }).expect(400);
      await http().patch('/api/users/me').set(bearer(employer)).send({ city: 'Paris' }).expect(400);
    });
  });

  describe('flags on an internship', () => {
    it('canManage is true only for the owning employer', async () => {
      expect((await http().get(`/api/internships/${qaId}`).set(bearer(employer))).body.canManage).toBe(true);
      expect((await http().get(`/api/internships/${qaId}`).set(bearer(otherEmployer))).body.canManage).toBe(false);
      expect((await http().get(`/api/internships/${qaId}`).set(bearer(student))).body.canManage).toBe(false);
      expect((await http().get(`/api/internships/${qaId}`).set(bearer(admin))).body.canManage).toBe(false);
      expect((await http().get(`/api/internships/${qaId}`)).body.canManage).toBe(false);
    });

    it('daysLeft and closingSoon come from the server clock', async () => {
      await ctx.prisma.internship.update({ where: { id: qaId }, data: { deadline: new Date(Date.now() + 3 * DAY + 60_000) } });
      const soon = await http().get(`/api/internships/${qaId}`).expect(200);
      expect(soon.body.daysLeft).toBe(3);
      expect(soon.body.closingSoon).toBe(true);

      await ctx.prisma.internship.update({ where: { id: qaId }, data: { deadline: new Date(Date.now() + 20 * DAY) } });
      const later = await http().get(`/api/internships/${qaId}`).expect(200);
      expect(later.body.closingSoon).toBe(false);

      const expired = await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'Business Intelligence Intern' } });
      const closed = await http().get(`/api/internships/${expired.id}`).expect(200);
      expect(closed.body.daysLeft).toBe(0);
      expect(closed.body.closingSoon).toBe(false);
    });
  });

  describe('counters', () => {
    it('/internships/mine returns totals', async () => {
      const res = await http().get('/api/internships/mine').set(bearer(employer)).expect(200);
      const items = res.body.items as { isExpired: boolean; applicationsCount: number }[];
      expect(res.body.totals).toEqual({
        total: items.length,
        open: items.filter((i) => !i.isExpired).length,
        applicants: items.reduce((sum, i) => sum + i.applicationsCount, 0),
      });
    });

    it('company page returns openCount', async () => {
      const company = await ctx.prisma.company.findFirstOrThrow({ where: { name: 'Steppe Soft' } });
      const res = await http().get(`/api/companies/${company.id}`).expect(200);
      expect(res.body.openCount).toBe(res.body.internships.filter((i: { isExpired: boolean }) => !i.isExpired).length);
    });

    it('withdrawing returns the new counts', async () => {
      const dana = await loginAs(ctx.app, 'dana@demo.kz');
      const created = await http()
        .post(`/api/internships/${vueId}/applications`)
        .set(bearer(dana))
        .send({ message: 'I would love to join your team and learn a lot.' })
        .expect(201);
      const before = (await http().get('/api/applications/mine').set(bearer(dana))).body.counts;
      const res = await http().delete(`/api/applications/${created.body.id}`).set(bearer(dana)).expect(200);
      expect(res.body.counts).toEqual({ ...before, ALL: before.ALL - 1, PENDING: before.PENDING - 1 });
    });
  });

  describe('favorites return the updated internship', () => {
    it('POST and DELETE answer with the internship and its favorite flag', async () => {
      const added = await http().post(`/api/favorites/${qaId}`).set(bearer(student)).expect(201);
      expect(added.body).toMatchObject({ id: qaId, favorite: true, title: 'QA Engineer Intern' });
      const removed = await http().delete(`/api/favorites/${qaId}`).set(bearer(student)).expect(200);
      expect(removed.body).toMatchObject({ id: qaId, favorite: false });
      await http().delete('/api/favorites/99999').set(bearer(student)).expect(404);
    });
  });

  describe('admin users: filter, search, pagination on the server', () => {
    it('filters by role and returns counts per role', async () => {
      const res = await http().get('/api/admin/users?role=EMPLOYER').set(bearer(admin)).expect(200);
      expect(res.body.items.every((u: { role: string }) => u.role === 'EMPLOYER')).toBe(true);
      expect(res.body.total).toBe(await ctx.prisma.user.count({ where: { role: 'EMPLOYER' } }));
      expect(res.body.counts).toEqual({
        ALL: await ctx.prisma.user.count(),
        STUDENT: await ctx.prisma.user.count({ where: { role: 'STUDENT' } }),
        EMPLOYER: await ctx.prisma.user.count({ where: { role: 'EMPLOYER' } }),
        ADMIN: 1,
      });
    });

    it('searches by name or email and paginates', async () => {
      const search = await http().get('/api/admin/users?search=aruzhan').set(bearer(admin)).expect(200);
      expect(search.body.items.map((u: { email: string }) => u.email)).toEqual(['aruzhan@demo.kz']);
      const page = await http().get('/api/admin/users?limit=3&page=2').set(bearer(admin)).expect(200);
      expect(page.body.items).toHaveLength(3);
      expect(page.body.page).toBe(2);
      await http().get('/api/admin/users?role=HACKER').set(bearer(admin)).expect(400);
    });
  });

  describe('status filter for applications', () => {
    it('student list is filtered, counts stay for all statuses', async () => {
      const all = await http().get('/api/applications/mine').set(bearer(student)).expect(200);
      const res = await http().get('/api/applications/mine?status=ACCEPTED').set(bearer(student)).expect(200);
      expect(res.body.items.every((a: { status: string }) => a.status === 'ACCEPTED')).toBe(true);
      expect(res.body.items).toHaveLength(all.body.counts.ACCEPTED);
      expect(res.body.counts).toEqual(all.body.counts);
      await http().get('/api/applications/mine?status=MAYBE').set(bearer(student)).expect(400);
    });

    it('applicants list returns items and counts, filtered by status', async () => {
      const res = await http().get(`/api/internships/${vueId}/applications?status=ACCEPTED`).set(bearer(employer)).expect(200);
      expect(res.body.items.every((a: { status: string }) => a.status === 'ACCEPTED')).toBe(true);
      expect(res.body.counts.ACCEPTED).toBe(res.body.items.length);
      expect(res.body.counts.ALL).toBeGreaterThanOrEqual(res.body.items.length);
    });
  });

  describe('profile and registration take the whole form', () => {
    const wholeForm = {
      fullName: 'Daniyar Omarov',
      avatarUrl: '',
      university: '',
      course: 1,
      specialty: '',
      skills: [],
      about: '',
      phone: '',
      githubUrl: '',
      companyName: 'Steppe Soft',
      city: 'Almaty',
      industry: 'IT',
      website: '',
      description: 'We build software for logistics.',
    };

    it("an employer's form with empty student fields is accepted; empty optional fields become null", async () => {
      const res = await http().patch('/api/users/me').set(bearer(employer)).send(wholeForm).expect(200);
      expect(res.body.company.website).toBeNull();
      expect(res.body.avatarUrl).toBeNull();
      expect(res.body.studentProfile).toBeNull();
    });

    it("a student's form ignores company fields and still validates own required fields", async () => {
      const form = { ...wholeForm, fullName: 'Aidana Seitkali', university: 'KBTU', specialty: 'IS', course: 3, companyName: '', city: undefined, industry: undefined, phone: '' };
      const res = await http().patch('/api/users/me').set(bearer(student)).send(form).expect(200);
      expect(res.body.studentProfile.university).toBe('KBTU');
      expect(res.body.studentProfile.phone).toBeNull();
      expect(res.body.company).toBeNull();
      await http().patch('/api/users/me').set(bearer(student)).send({ ...form, university: '' }).expect(400);
    });

    it('register accepts the whole form of the other role with empty fields', async () => {
      const res = await http()
        .post('/api/auth/register')
        .send({ ...wholeForm, role: 'EMPLOYER', email: 'whole.form@test.kz', password: 'secret1', companyName: 'Whole Form LLC' })
        .expect(201);
      expect(res.body.user.company.name).toBe('Whole Form LLC');
      expect(res.body.user.company.website).toBeNull();
    });
  });
});
