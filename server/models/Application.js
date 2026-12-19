const mongoose = require('mongoose');

const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract', 'Remote'];
const APPLICATION_STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Rejected', 'Selected'];

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be one of: ' + JOB_TYPES.join(', '),
      },
      default: 'Internship',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be one of: ' + APPLICATION_STATUSES.join(', '),
      },
      default: 'Applied',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [3000, 'Job description cannot exceed 3000 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewDetails: {
      type: String,
      trim: true,
      maxlength: [1000, 'Interview details cannot exceed 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, interviewDate: 1 });
applicationSchema.index({ userId: 1, companyName: 1, jobRole: 1 });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.JOB_TYPES = JOB_TYPES;
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
