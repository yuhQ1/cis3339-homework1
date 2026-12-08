const express = require('express');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { requireObjectId, pickStrings } = require('./helpers');

const router = express.Router();

// GET /api/courses -> every course (sorted by course ID) with how many students are enrolled
router.get('/', async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().sort({ courseKey: 1 }),
    Enrollment.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]),
  ]);
  const countByCourse = new Map(counts.map((entry) => [String(entry._id), entry.count]));
  res.json(courses.map((course) => ({ ...course.toJSON(), enrolledCount: countByCourse.get(String(course._id)) || 0 })));
});

// POST /api/courses  { courseId, name }
router.post('/', async (req, res) => {
  const data = pickStrings(req.body, ['courseId', 'name']);
  const course = new Course(data);
  await course.validate();

  const duplicate = () =>
    new HttpError(409, `A course with ID ${course.courseId} already exists`, {
      courseId: 'This course ID is already in use',
    });
  if (await Course.exists({ courseKey: course.courseKey })) throw duplicate();
  try {
    await course.save();
  } catch (error) {
    if (error.code === 11000) throw duplicate();
    throw error;
  }
  res.status(201).json({ ...course.toJSON(), enrolledCount: 0 });
});

// GET /api/courses/:id/students -> the course roster (all students enrolled in the course)
router.get('/:id/students', async (req, res) => {
  const id = requireObjectId(req.params.id, 'course id');
  const course = await Course.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  const enrollments = await Enrollment.find({ course: id }).select('student createdAt');
  const students = await Student.find({ _id: { $in: enrollments.map((entry) => entry.student) } }).sort({ name: 1, studentId: 1 });
  const enrolledAt = new Map(enrollments.map((entry) => [String(entry.student), entry.createdAt]));
  res.json({
    course,
    students: students.map((student) => ({ ...student.toJSON(), enrolledAt: enrolledAt.get(String(student._id)) })),
  });
});

// DELETE /api/courses/:id  -> also removes that course's enrollments
router.delete('/:id', async (req, res) => {
  const id = requireObjectId(req.params.id, 'course id');
  const course = await Course.findByIdAndDelete(id);
  if (!course) throw new HttpError(404, 'Course not found');
  const removed = await Enrollment.deleteMany({ course: id });
  res.json({ message: 'Course deleted', course, removedEnrollments: removed.deletedCount });
});

module.exports = router;
