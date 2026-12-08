const mongoose = require('mongoose');

// An enrollment links one existing student to one existing course.
const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: [true, 'Student is required'] },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: [true, 'Course is required'] },
  },
  { timestamps: true, toJSON: { versionKey: false } }
);

// A student can be enrolled in a given course only once (duplicate enrollments are rejected).
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
// Speeds up the course roster and the cascading deletes.
enrollmentSchema.index({ course: 1 });

module.exports = mongoose.models.Enrollment || mongoose.model('Enrollment', enrollmentSchema);
