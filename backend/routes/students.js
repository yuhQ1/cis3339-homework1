const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError } = require('../middleware/errors');
const { requireObjectId, pickStrings, escapeRegex } = require('./helpers');

const router = express.Router();

// GET /api/students            -> every student, sorted by name
// GET /api/students?search=jo  -> students whose name or student ID contains the text (case-insensitive)
router.get('/', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const filter = {};
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { studentId: pattern }];
  }
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 });
  res.json(students);
});

router.get('/:id', async (req, res) => {
  const student = await Student.findById(requireObjectId(req.params.id, 'student id'));
  if (!student) throw new HttpError(404, 'Student not found');
  res.json(student);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const data = pickStrings(req.body, ['name', 'studentId', 'phone', 'zip']);
  const student = new Student(data);
  await student.validate(); // field-level 400 errors come from the schema rules

  const existing = await Student.exists({ studentKey: student.studentKey });
  if (existing) {
    throw new HttpError(409, `A student with ID ${student.studentId} already exists`, {
      studentId: 'This student ID is already in use',
    });
  }
  try {
    await student.save();
  } catch (error) {
    // Two requests can race past the check above; the unique index is the final guard.
    if (error.code === 11000) {
      throw new HttpError(409, `A student with ID ${student.studentId} already exists`, {
        studentId: 'This student ID is already in use',
      });
    }
    throw error;
  }
  res.status(201).json(student);
});

// DELETE /api/students/:id  -> also removes that student's enrollments
router.delete('/:id', async (req, res) => {
  const id = requireObjectId(req.params.id, 'student id');
  const student = await Student.findByIdAndDelete(id);
  if (!student) throw new HttpError(404, 'Student not found');
  // The student is deleted first so no new enrollment can reference them, then the old ones go.
  const removed = await Enrollment.deleteMany({ student: id });
  res.json({ message: 'Student deleted', student, removedEnrollments: removed.deletedCount });
});

module.exports = router;
