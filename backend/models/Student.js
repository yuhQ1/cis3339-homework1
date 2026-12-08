const mongoose = require('mongoose');

const PHONE_PATTERN = /^[0-9()+\-.\s]+$/;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
const STUDENT_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      maxlength: [20, 'Student ID must be 20 characters or fewer'],
      match: [STUDENT_ID_PATTERN, 'Student ID may only contain letters, numbers, dashes and underscores'],
    },
    // Lower-cased copy of studentId. The unique index lives here so "A1" and "a1" count as duplicates.
    studentKey: { type: String, unique: true, select: false },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      validate: {
        validator: (value) => PHONE_PATTERN.test(value) && value.replace(/\D/g, '').length >= 7 && value.replace(/\D/g, '').length <= 15,
        message: 'Phone number must contain 7 to 15 digits (for example 555-1234)',
      },
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [ZIP_PATTERN, 'ZIP code must be 5 digits (for example 77001) or ZIP+4'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        delete ret.studentKey; // internal field, never sent to the client
        return ret;
      },
    },
  }
);

studentSchema.pre('validate', function setKey(next) {
  if (typeof this.studentId === 'string') {
    this.studentKey = this.studentId.trim().toLowerCase();
  }
  next();
});

studentSchema.index({ name: 1 });

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
