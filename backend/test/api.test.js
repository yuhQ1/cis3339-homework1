// API tests. They need MongoDB running locally and use a SEPARATE database (name must end in _test),
// which is dropped before and after the run. Run with: npm test
const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');

const TEST_URI = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1_test';
if (!/_test(\?|$)/.test(TEST_URI)) {
  throw new Error('Refusing to run: the test database name must end in "_test".');
}

const mongoose = require('mongoose');
const { createApp } = require('../app');
const { connectDatabase, disconnectDatabase } = require('../db');

let server;
let base;

async function api(method, path, body) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { status: response.status, json, text };
}

before(async () => {
  await connectDatabase(TEST_URI);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  server = createApp({ frontendDist: '/nonexistent-dist' }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

const john = { name: 'John', studentId: '1001', phone: '555-1234', zip: '77001' };
const jane = { name: 'Jane', studentId: '1002', phone: '555-5678', zip: '77002' };

describe('health and routing', () => {
  test('GET /api/health reports the database is connected', async () => {
    const res = await api('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { status: 'ok', database: 'connected' });
  });
  test('unknown API route returns JSON 404', async () => {
    const res = await api('GET', '/api/nope');
    assert.equal(res.status, 404);
    assert.ok(res.json.error);
  });
  test('malformed JSON body returns JSON 400', async () => {
    const res = await api('POST', '/api/students', '{bad json');
    assert.equal(res.status, 400);
    assert.equal(res.json.error, 'Request body is not valid JSON');
  });
  test('non-API GET without a built frontend explains what to do', async () => {
    const res = await api('GET', '/students');
    assert.equal(res.status, 503);
    assert.match(res.text, /npm run build/);
  });
});

describe('students', () => {
  test('creates, finds and lists students', async () => {
    const created = await api('POST', '/api/students', john);
    assert.equal(created.status, 201);
    assert.equal(created.json.name, 'John');
    assert.equal(created.json.studentKey, undefined, 'internal key must not leak');
    assert.equal((await api('POST', '/api/students', jane)).status, 201);

    const found = await api('GET', '/api/students?search=john');
    assert.deepEqual(found.json.map((s) => s.name), ['John']);
    const byId = await api('GET', '/api/students?search=1002');
    assert.deepEqual(byId.json.map((s) => s.name), ['Jane']);
    const all = await api('GET', '/api/students');
    assert.equal(all.json.length, 2);
    assert.equal((await api('GET', '/api/students?search=zzz')).json.length, 0);
  });

  test('search treats regex characters literally', async () => {
    const res = await api('GET', '/api/students?search=' + encodeURIComponent('.*'));
    assert.equal(res.status, 200);
    assert.equal(res.json.length, 0);
  });

  test('rejects missing and badly formatted fields with field details', async () => {
    const empty = await api('POST', '/api/students', {});
    assert.equal(empty.status, 400);
    assert.deepEqual(Object.keys(empty.json.details).sort(), ['name', 'phone', 'studentId', 'zip']);
    const bad = await api('POST', '/api/students', { ...john, studentId: '2001', zip: 'abcde', phone: 'x' });
    assert.equal(bad.status, 400);
    assert.ok(bad.json.details.zip && bad.json.details.phone);
  });

  test('rejects a duplicate student ID (also when only the letter case differs)', async () => {
    const dup = await api('POST', '/api/students', { ...jane, name: 'Someone Else' });
    assert.equal(dup.status, 409);
    assert.ok(dup.json.details.studentId);
    await api('POST', '/api/students', { name: 'Al', studentId: 'AB-1', phone: '555-0000', zip: '77003' });
    const caseDup = await api('POST', '/api/students', { name: 'Al2', studentId: 'ab-1', phone: '555-0000', zip: '77003' });
    assert.equal(caseDup.status, 409);
    const list = await api('GET', '/api/students?search=ab-1');
    await api('DELETE', `/api/students/${list.json[0]._id}`);
  });

  test('ignores fields that are not part of the student (no mass assignment)', async () => {
    const res = await api('POST', '/api/students', { name: 'Eve', studentId: '3001', phone: '555-1111', zip: '77004', _id: '000000000000000000000000', isAdmin: true });
    assert.equal(res.status, 201);
    assert.notEqual(res.json._id, '000000000000000000000000');
    assert.equal(res.json.isAdmin, undefined);
    await api('DELETE', `/api/students/${res.json._id}`);
  });

  test('invalid and unknown ids', async () => {
    assert.equal((await api('GET', '/api/students/not-an-id')).status, 400);
    assert.equal((await api('GET', '/api/students/aaaaaaaaaaaaaaaaaaaaaaaa')).status, 404);
    assert.equal((await api('DELETE', '/api/students/aaaaaaaaaaaaaaaaaaaaaaaa')).status, 404);
  });
});

describe('courses', () => {
  test('creates and lists courses; rejects duplicates and missing fields', async () => {
    const c1 = await api('POST', '/api/courses', { courseId: 'CIS 3339', name: 'Enterprise Applications Development' });
    assert.equal(c1.status, 201);
    assert.equal((await api('POST', '/api/courses', { courseId: 'CIS 3368', name: 'Advanced Object-Oriented Programming' })).status, 201);
    const list = await api('GET', '/api/courses');
    assert.deepEqual(list.json.map((c) => c.courseId), ['CIS 3339', 'CIS 3368']);
    assert.equal(list.json[0].enrolledCount, 0);

    const dup = await api('POST', '/api/courses', { courseId: 'cis   3339', name: 'Other' });
    assert.equal(dup.status, 409);
    assert.ok(dup.json.details.courseId);
    const missing = await api('POST', '/api/courses', { courseId: '  ', name: '' });
    assert.equal(missing.status, 400);
    assert.ok(missing.json.details.courseId && missing.json.details.name);
  });
});

describe('enrollments and data integrity', () => {
  let johnId; let janeId; let c3339; let c3368;

  before(async () => {
    johnId = (await api('GET', '/api/students?search=john')).json[0]._id;
    janeId = (await api('GET', '/api/students?search=jane')).json[0]._id;
    const courses = (await api('GET', '/api/courses')).json;
    c3339 = courses.find((c) => c.courseId === 'CIS 3339')._id;
    c3368 = courses.find((c) => c.courseId === 'CIS 3368')._id;
  });

  test('enrolls a student, rejects the duplicate, enrolls a second student, lists the roster', async () => {
    const first = await api('POST', '/api/enrollments', { studentId: johnId, courseId: c3339 });
    assert.equal(first.status, 201);
    const dup = await api('POST', '/api/enrollments', { studentId: johnId, courseId: c3339 });
    assert.equal(dup.status, 409);
    assert.match(dup.json.error, /already enrolled/);
    assert.equal((await api('POST', '/api/enrollments', { studentId: janeId, courseId: c3339 })).status, 201);

    const roster = await api('GET', `/api/courses/${c3339}/students`);
    assert.equal(roster.status, 200);
    assert.equal(roster.json.course.courseId, 'CIS 3339');
    assert.deepEqual(roster.json.students.map((s) => s.name), ['Jane', 'John']);
    const list = await api('GET', '/api/courses');
    assert.equal(list.json.find((c) => c._id === c3339).enrolledCount, 2);
  });

  test('rejects enrollments that reference missing or invalid records', async () => {
    assert.equal((await api('POST', '/api/enrollments', {})).status, 400);
    assert.equal((await api('POST', '/api/enrollments', { studentId: 'bad', courseId: c3339 })).status, 400);
    const noStudent = await api('POST', '/api/enrollments', { studentId: 'aaaaaaaaaaaaaaaaaaaaaaaa', courseId: c3339 });
    assert.equal(noStudent.status, 404);
    const noCourse = await api('POST', '/api/enrollments', { studentId: johnId, courseId: 'aaaaaaaaaaaaaaaaaaaaaaaa' });
    assert.equal(noCourse.status, 404);
  });

  test('deleting a student removes that student\'s enrollments', async () => {
    assert.equal((await api('POST', '/api/enrollments', { studentId: johnId, courseId: c3368 })).status, 201);
    const del = await api('DELETE', `/api/students/${johnId}`);
    assert.equal(del.status, 200);
    assert.equal(del.json.removedEnrollments, 2);
    assert.deepEqual((await api('GET', `/api/courses/${c3339}/students`)).json.students.map((s) => s.name), ['Jane']);
    assert.equal((await api('GET', `/api/enrollments?student=${johnId}`)).json.length, 0);
    assert.equal((await api('GET', '/api/students?search=john')).json.length, 0);
  });

  test('deleting a course removes that course\'s enrollments', async () => {
    const del = await api('DELETE', `/api/courses/${c3339}`);
    assert.equal(del.status, 200);
    assert.equal(del.json.removedEnrollments, 1);
    assert.equal((await api('GET', `/api/courses/${c3339}/students`)).status, 404);
    assert.equal((await api('GET', '/api/enrollments')).json.length, 0);
  });

  test('un-enrolling removes a single enrollment', async () => {
    const created = await api('POST', '/api/enrollments', { studentId: janeId, courseId: c3368 });
    assert.equal(created.status, 201);
    assert.equal((await api('DELETE', `/api/enrollments/${created.json._id}`)).status, 200);
    assert.equal((await api('DELETE', `/api/enrollments/${created.json._id}`)).status, 404);
  });

  test('indexes exist after startup against an empty database', async () => {
    const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).sort();
    assert.deepEqual(names, ['courses', 'enrollments', 'students']);
    const enrollmentIndexes = await mongoose.model('Enrollment').collection.indexes();
    assert.ok(enrollmentIndexes.some((i) => i.unique && i.key.student === 1 && i.key.course === 1));
  });
});
