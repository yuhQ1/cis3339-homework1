const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { requireObjectId } = require('./helpers');

const router = express.Router();

// GET /api/enrollments            -> every enrollment, with the student and course filled in
// GET /api/enrollments?course=ID  -> only the enrollments of one course
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.course) filter.course = requireObjectId(String(req.query.course), 'course id');
  if (req.query.student) filter.student = requireObjectId(String(req.query.student), 'student id');
  const enrollments = await Enrollment.find(filter).sort({ createdAt: -1 }).populate('student').populate('course');
  res.json(enrollments);
});

// POST /api/enrollments  { studentId, courseId }   (both are the MongoDB _id values from the API)
router.post('/', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const details = {};
  if (!body.studentId) details.studentId = 'Select a student';
  if (!body.courseId) details.courseId = 'Select a course';
  if (Object.keys(details).length) throw new HttpError(400, 'Select a student and a course', details);

  const studentId = requireObjectId(String(body.studentId), 'student id');
  const courseId = requireObjectId(String(body.courseId), 'course id');

  // An enrollment may only reference an existing student and an existing course.
  const [student, course] = await Promise.all([Student.findById(studentId), Course.findById(courseId)]);
  if (!student) throw new HttpError(404, 'Student not found');
  if (!course) throw new HttpError(404, 'Course not found');

  const duplicate = () =>
    new HttpError(409, `${student.name} is already enrolled in ${course.courseId}`);
  if (await Enrollment.exists({ student: studentId, course: courseId })) throw duplicate();

  let enrollment;
  try {
    enrollment = await Enrollment.create({ student: studentId, course: courseId });
  } catch (error) {
    if (error.code === 11000) throw duplicate();
    throw error;
  }

  // Guard against a student or course being deleted between the check above and the insert.
  const [studentStillThere, courseStillThere] = await Promise.all([
    Student.exists({ _id: studentId }),
    Course.exists({ _id: courseId }),
  ]);
  if (!studentStillThere || !courseStillThere) {
    await Enrollment.deleteOne({ _id: enrollment._id });
    throw new HttpError(409, 'The student or course was deleted while enrolling. Please try again.');
  }

  res.status(201).json({ _id: enrollment._id, student, course, createdAt: enrollment.createdAt });
});

// DELETE /api/enrollments/:id  -> remove one enrollment (un-enroll)
router.delete('/:id', async (req, res) => {
  const enrollment = await Enrollment.findByIdAndDelete(requireObjectId(req.params.id, 'enrollment id'));
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  res.json({ message: 'Enrollment removed', enrollment });
});

module.exports = router;
