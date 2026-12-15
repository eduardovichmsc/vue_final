import request from 'supertest';
import { createTestApp, loginAs, TestContext } from './utils.js';

describe('auth', () => {
  let ctx: TestContext;
  const http = () => request(ctx.app.getHttpServer());

  beforeAll(async () => {
    ctx = await createTestApp();
  });
  afterAll(async () => ctx.close());

  const student = {
    email: 'new.student@test.kz',
    password: 'secret1',
    fullName: 'New Student',
    role: 'STUDENT',
    university: 'KBTU',
    course: 2,
    specialty: 'Computer Science',
    skills: ['Vue', 'SQL'],
  };

  it('registers a student', async () => {
    const res = await http().post('/api/auth/register').send(student).expect(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user.role).toBe('STUDENT');
    expect(res.body.user.studentProfile.university).toBe('KBTU');
    expect(res.body.user.studentProfile.skills).toEqual(['Vue', 'SQL']);
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('registers an employer with a company', async () => {
    const res = await http()
      .post('/api/auth/register')
      .send({
        email: 'hr@newco.kz',
        password: 'secret1',
        fullName: 'HR Person',
        role: 'EMPLOYER',
        companyName: 'NewCo',
        city: 'Astana',
        industry: 'IT',
      })
      .expect(201);
    expect(res.body.user.company.name).toBe('NewCo');
  });

  it('rejects admin registration, duplicates and short passwords', async () => {
    await http().post('/api/auth/register').send({ ...student, email: 'x@test.kz', role: 'ADMIN' }).expect(400);
    await http().post('/api/auth/register').send(student).expect(409);
    await http().post('/api/auth/register').send({ ...student, email: 'y@test.kz', password: '123' }).expect(400);
  });

  it('rejects a student without profile fields', async () => {
    await http()
      .post('/api/auth/register')
      .send({ email: 'z@test.kz', password: 'secret1', fullName: 'Z', role: 'STUDENT' })
      .expect(400);
  });

  it('logs in with the demo password', async () => {
    const res = await http()
      .post('/api/auth/login')
      .send({ email: 'student@demo.kz', password: 'password123' })
      .expect(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user.email).toBe('student@demo.kz');
    await http().post('/api/auth/login').send({ email: 'student@demo.kz', password: 'wrong-pass' }).expect(401);
    await http().post('/api/auth/login').send({ email: 'nobody@demo.kz', password: 'password123' }).expect(401);
  });

  it('returns the current user only with a valid token', async () => {
    const token = await loginAs(ctx.app, 'student@demo.kz');
    const res = await http().get('/api/auth/me').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body.email).toBe('student@demo.kz');
    await http().get('/api/auth/me').expect(401);
    await http().get('/api/auth/me').set('Authorization', 'Bearer garbage').expect(401);
  });

  it('updates own profile', async () => {
    const token = await loginAs(ctx.app, 'student@demo.kz');
    await http()
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ about: 'Updated about text', skills: ['Vue', 'Nest'] })
      .expect(200);
    const me = await http().get('/api/auth/me').set('Authorization', `Bearer ${token}`).expect(200);
    expect(me.body.studentProfile.about).toBe('Updated about text');
    expect(me.body.studentProfile.skills).toEqual(['Vue', 'Nest']);
  });

  it('clears optional profile fields with null', async () => {
    const token = await loginAs(ctx.app, 'student@demo.kz');
    await http()
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ phone: '+7 700 000 00 00', githubUrl: 'https://github.com/someone' })
      .expect(200);
    const res = await http()
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ phone: null, githubUrl: null })
      .expect(200);
    expect(res.body.studentProfile.phone).toBeNull();
    expect(res.body.studentProfile.githubUrl).toBeNull();
  });

  it('updates employer company', async () => {
    const token = await loginAs(ctx.app, 'employer@demo.kz');
    const res = await http()
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyName: 'Steppe Soft Renamed', description: 'New description' })
      .expect(200);
    expect(res.body.company.name).toBe('Steppe Soft Renamed');
  });
});
