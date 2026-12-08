const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      trim: true,
      maxlength: [20, 'Course ID must be 20 characters or fewer'],
    },
    // Lower-cased, whitespace-collapsed copy of courseId. The unique index lives here so that
    // "CIS 3339" and "cis  3339" are rejected as duplicates.
    courseKey: { type: String, unique: true, select: false },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [100, 'Course name must be 100 characters or fewer'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.courseKey; // internal field, never sent to the client
        return ret;
      },
    },
  }
);

courseSchema.pre('validate', function setKey(next) {
  if (typeof this.courseId === 'string') {
    this.courseId = this.courseId.replace(/\s+/g, ' ').trim();
    this.courseKey = this.courseId.toLowerCase();
  }
  next();
});

module.exports = mongoose.models.Course || mongoose.model('Course', courseSchema);
