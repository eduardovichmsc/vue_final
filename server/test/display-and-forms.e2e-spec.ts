import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('ready-to-show data and raw form input', () => {
  let ctx: TestContext;
  let student: string;
  let employer: string;
  let admin: string;
  let qaId: number;
  const http = () => request(ctx.app.getHttpServer());
  const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
  const DAY = 24 * 60 * 60 * 1000;

  beforeAll(async () => {
    ctx = await createTestApp();
    student = await loginAs(ctx.app, 'student@demo.kz');
    employer = await loginAs(ctx.app, 'employer@demo.kz');
    admin = await loginAs(ctx.app, 'admin@demo.kz');
    qaId = (await ctx.prisma.internship.findFirstOrThrow({ where: { title: 'QA Engineer Intern' } })).id;
  });

  afterAll(async () => ctx.close());

  describe('catalog accepts the filter form as it is', () => {
    it('empty filters are ignored instead of rejected', async () => {
      const all = await http().get('/api/internships?limit=50').expect(200);
      const res = await http()
        .get('/api/internships?search=&city=&format=&field=&paid=&onlyOpen=false&sort=newest&page=1&limit=50')
        .expect(200);
      expect(res.body.total).toBe(all.body.total);
    });

    it('a wrong value is still rejected', async () => {
      await http().get('/api/internships?city=Paris').expect(400);
      await http().get('/api/internships?paid=maybe').expect(400);
    });
  });

  describe('labels come from the server', () => {
    it('an internship carries its format, salary and status text', async () => {
      const res = await http().get('/api/internships?search=Vue').expect(200);
      const vue = res.body.items[0];
      expect(vue.formatLabel).toBe('Hybrid');
      expect(vue.salaryText).toBe(`${(150000).toLocaleString('ru-RU')} ₸ / month`);
      expect(vue.status).toBe('OPEN');
      expect(vue.statusLabel).toBe('Open');
      const qa = (await http().get(`/api/internships/${qaId}`).expect(200)).body;
      expect(qa.salaryText).toBe('Unpaid');
    });

    it('an expired internship is CLOSED', async () => {
      const row = await ctx.prisma.internship.update({ where: { id: qaId }, data: { deadline: new Date(Date.now() - DAY) } });
      const res = await http().get(`/api/internships/${row.id}`).expect(200);
      expect(res.body.status).toBe('CLOSED');
      expect(res.body.statusLabel).toBe('Closed');
      await ctx.prisma.internship.update({ where: { id: qaId }, data: { deadline: new Date(Date.now() + 30 * DAY) } });
    });

    it('an application carries its status text', async () => {
      const res = await http().get('/api/applications/mine').set(bearer(student)).expect(200);
      const labels = { PENDING: 'Under review', ACCEPTED: 'Accepted', REJECTED: 'Rejected' } as Record<string, string>;
      for (const app of res.body.items) expect(app.statusLabel).toBe(labels[app.status]);
    });

    it('response templates are part of the options', async () => {
      const res = await http().get('/api/options').expect(200);
      expect(res.body.responseTemplates.ACCEPTED.length).toBeGreaterThan(0);
      expect(res.body.responseTemplates.REJECTED.length).toBeGreaterThan(0);
      expect(res.body.responseTemplates.ACCEPTED[0]).toEqual({ label: expect.any(String), text: expect.any(String) });
    });
  });

  describe('applicants come with their internship', () => {
    it('the list names the internship it belongs to', async () => {
      const res = await http().get(`/api/internships/${qaId}/applications`).set(bearer(employer)).expect(200);
      expect(res.body.internship).toEqual({ id: qaId, title: 'QA Engineer Intern' });
      expect(Array.isArray(res.body.items)).toBe(true);
    });
  });

  describe('the internship form is sent as it is', () => {
    const base = {
      title: '  Support Intern  ',
      description: '  Help our users by answering their questions in the chat every day.  ',
      requirements: ['  Friendly  ', 'English'],
      city: 'Almaty',
      format: 'ONSITE',
      field: 'IT',
    };

    it('trims the text, drops the salary of an unpaid internship and moves the deadline to the end of the day', async () => {
      const deadline = new Date(Date.now() + 10 * DAY);
      deadline.setHours(9, 30, 0, 0);
      const res = await http()
        .post('/api/internships')
        .set(bearer(employer))
        .send({ ...base, paid: false, salary: 120000, deadline: deadline.toISOString() })
        .expect(201);
      expect(res.body.title).toBe('Support Intern');
      expect(res.body.description).toBe('Help our users by answering their questions in the chat every day.');
      expect(res.body.requirements).toEqual(['Friendly', 'English']);
      expect(res.body.salary).toBeNull();
      const saved = new Date(res.body.deadline);
      expect([saved.getHours(), saved.getMinutes(), saved.getSeconds()]).toEqual([23, 59, 59]);
      expect(saved.toDateString()).toBe(deadline.toDateString());
    });

    it('today is a valid deadline', async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      await http()
        .post('/api/internships')
        .set(bearer(employer))
        .send({ ...base, paid: false, deadline: today.toISOString() })
        .expect(201);
    });
  });

  describe('admin users page never runs past the end', () => {
    it('a page after the last one returns the last page', async () => {
      const res = await http().get('/api/admin/users?role=ADMIN&page=5&limit=10').set(bearer(admin)).expect(200);
      expect(res.body.page).toBe(1);
      expect(res.body.items).toHaveLength(1);
    });
  });
});
