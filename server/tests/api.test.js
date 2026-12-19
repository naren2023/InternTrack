const request = require('supertest');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('../app');
const User = require('../models/User');
const Application = require('../models/Application');

const TEST_URI = process.env.TEST_MONGO_URI || process.env.MONGO_URI;
const hasValidUri =
  Boolean(TEST_URI) && !TEST_URI.includes('USERNAME:PASSWORD@CLUSTER_HOST');

const describeIfDb = hasValidUri ? describe : describe.skip;

if (!hasValidUri) {
  test('database URI required notice', () => {
    throw new Error(
      'Integration tests skipped because MONGO_URI / TEST_MONGO_URI is missing or still uses placeholder credentials. Configure server/.env and re-run npm test.'
    );
  });
}

describeIfDb('InternTrack API Integration Tests', () => {
  const uniqueSuffix = Date.now();
  const userA = {
    name: 'Test Student A',
    email: `studenta.${uniqueSuffix}@interntrack.test`,
    password: 'Password123!',
  };
  const userB = {
    name: 'Test Student B',
    email: `studentb.${uniqueSuffix}@interntrack.test`,
    password: 'Password456!',
  };

  let tokenA;
  let tokenB;
  let userAId;
  let userBId;
  let appAId;

  beforeAll(async () => {
    await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 10000 });
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      const ids = [userAId, userBId].filter(Boolean);
      if (ids.length) {
        await Application.deleteMany({ userId: { $in: ids } });
        await User.deleteMany({ _id: { $in: ids } });
      }
      await mongoose.disconnect();
    }
  });

  test('1. Register User A successfully', async () => {
    const res = await request(app).post('/api/auth/register').send(userA);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe(userA.email);
    expect(res.body.user.password).toBeUndefined();
    tokenA = res.body.token;
    userAId = res.body.user._id;
  });

  test('1b. Reject duplicate registration email', async () => {
    const res = await request(app).post('/api/auth/register').send(userA);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('2. Login with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: userA.email,
      password: userA.password,
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
  });

  test('3. Login with invalid credentials returns 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: userA.email,
      password: 'WrongPassword!',
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('4. Protected endpoints reject missing token', async () => {
    const meRes = await request(app).get('/api/auth/me');
    const appsRes = await request(app).get('/api/applications');
    expect(meRes.status).toBe(401);
    expect(appsRes.status).toBe(401);
  });

  test('4b. Get current user profile with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(userA.email);
  });

  test('5. Create application for User A', async () => {
    const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        companyName: 'Frigga Cloud',
        jobRole: 'Software Developer Intern',
        jobType: 'Internship',
        location: 'Remote',
        applicationDate: new Date().toISOString(),
        status: 'Interview',
        description: 'MERN stack internship role',
        notes: 'Prepare Express and MongoDB concepts',
        interviewDate: futureDate,
        interviewDetails: 'Technical round on Google Meet',
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.application.companyName).toBe('Frigga Cloud');
    appAId = res.body.application._id;
  });

  test('5b. Invalid application input returns 400', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        companyName: '',
        status: 'InvalidStatus',
      });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('6. Get applications with search and status filter', async () => {
    const res = await request(app)
      .get('/api/applications?search=Frigga&status=Interview')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.applications[0]._id).toBe(appAId);
  });

  test('6b. Reject malformed, unsupported, repeated, and oversized list query parameters', async () => {
    const invalidQueries = [
      'status=Unknown',
      'jobType=Unknown',
      'hasInterview=yes',
      'sortBy=__proto__',
      'order=sideways',
      'search=one&search=two',
      'search%5Bterm%5D=Frigga',
      `search=${'a'.repeat(101)}`,
      'unsupported=value',
    ];

    for (const query of invalidQueries) {
      const res = await request(app)
        .get(`/api/applications?${query}`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
    }
  });

  test('6c. Search treats regex syntax literally and interview filter supports both values', async () => {
    const literalSearch = await request(app)
      .get('/api/applications?search=Frigga.*')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(literalSearch.status).toBe(200);
    expect(literalSearch.body.count).toBe(0);

    const withInterview = await request(app)
      .get('/api/applications?hasInterview=true')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(withInterview.status).toBe(200);
    expect(withInterview.body.count).toBe(1);
    expect(withInterview.body.applications[0]._id).toBe(appAId);

    const withoutInterview = await request(app)
      .get('/api/applications?hasInterview=false')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(withoutInterview.status).toBe(200);
    expect(withoutInterview.body.count).toBe(0);
  });

  test('6d. createdAt sorting honors the requested direction', async () => {
    const older = await Application.create({
      userId: userAId,
      companyName: 'Older sort fixture',
      jobRole: 'Developer',
      location: 'Remote',
    });
    const newer = await Application.create({
      userId: userAId,
      companyName: 'Newer sort fixture',
      jobRole: 'Developer',
      location: 'Remote',
    });
    const olderDate = new Date('2020-01-01T00:00:00.000Z');
    const newerDate = new Date('2021-01-01T00:00:00.000Z');
    await Application.collection.updateOne(
      { _id: older._id },
      { $set: { createdAt: olderDate } }
    );
    await Application.collection.updateOne(
      { _id: newer._id },
      { $set: { createdAt: newerDate } }
    );

    try {
      const ascending = await request(app)
        .get('/api/applications?sortBy=createdAt&order=asc')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(ascending.status).toBe(200);
      expect(ascending.body.applications.slice(0, 2).map((item) => item._id)).toEqual([
        older._id.toString(),
        newer._id.toString(),
      ]);

      const descending = await request(app)
        .get('/api/applications?sortBy=createdAt&order=desc')
        .set('Authorization', `Bearer ${tokenA}`);
      expect(descending.status).toBe(200);
      expect(descending.body.applications.slice(0, 2).map((item) => item._id)).toEqual([
        appAId,
        newer._id.toString(),
      ]);
    } finally {
      await Application.deleteMany({ _id: { $in: [older._id, newer._id] } });
    }
  });

  test('7. Update application for User A', async () => {
    const res = await request(app)
      .put(`/api/applications/${appAId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        status: 'Selected',
        notes: 'Offer extended!',
      });
    expect(res.status).toBe(200);
    expect(res.body.application.status).toBe('Selected');
    expect(res.body.application.notes).toBe('Offer extended!');
  });

  test('8. Dashboard statistics reflect updated application', async () => {
    const res = await request(app)
      .get('/api/applications/stats')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    expect(res.body.stats.total).toBe(1);
    expect(res.body.stats.selected).toBe(1);
    expect(res.body.stats.responseRate).toBe(100);
    expect(res.body.stats.upcomingInterviews.length).toBe(1);
  });

  test('9. User data isolation prevents User B from accessing User A records', async () => {
    const regB = await request(app).post('/api/auth/register').send(userB);
    expect(regB.status).toBe(201);
    tokenB = regB.body.token;
    userBId = regB.body.user._id;

    const listB = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.count).toBe(0);

    const getRes = await request(app)
      .get(`/api/applications/${appAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(getRes.status).toBe(403);

    const putRes = await request(app)
      .put(`/api/applications/${appAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'Rejected' });
    expect(putRes.status).toBe(403);

    const delRes = await request(app)
      .delete(`/api/applications/${appAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(delRes.status).toBe(403);
  });

  test('10. Delete application succeeds for owner', async () => {
    const delRes = await request(app)
      .delete(`/api/applications/${appAId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deletedId).toBe(appAId);

    const getRes = await request(app)
      .get(`/api/applications/${appAId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(getRes.status).toBe(404);
  });

  test('11. Invalid ObjectId returns 400', async () => {
    const res = await request(app)
      .get('/api/applications/not-a-valid-id')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(400);
  });

  test('12. Logout returns 200', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
