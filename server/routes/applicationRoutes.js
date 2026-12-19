const express = require('express');
const { body, param } = require('express-validator');
const {
  getApplications,
  getStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { JOB_TYPES, APPLICATION_STATUSES } = require('../models/Application');

const router = express.Router();

const idValidator = [
  param('id').isMongoId().withMessage('Invalid application ID format'),
];

const applicationBodyValidators = (isUpdate = false) => [
  isUpdate
    ? body('companyName')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Company name cannot be empty')
        .isLength({ max: 120 })
        .withMessage('Company name cannot exceed 120 characters')
    : body('companyName')
        .trim()
        .notEmpty()
        .withMessage('Company name is required')
        .isLength({ max: 120 })
        .withMessage('Company name cannot exceed 120 characters'),
  isUpdate
    ? body('jobRole')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Job role cannot be empty')
        .isLength({ max: 120 })
        .withMessage('Job role cannot exceed 120 characters')
    : body('jobRole')
        .trim()
        .notEmpty()
        .withMessage('Job role is required')
        .isLength({ max: 120 })
        .withMessage('Job role cannot exceed 120 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage('Job type must be one of: ' + JOB_TYPES.join(', ')),
  isUpdate
    ? body('location')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Location cannot be empty')
        .isLength({ max: 120 })
        .withMessage('Location cannot exceed 120 characters')
    : body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required')
        .isLength({ max: 120 })
        .withMessage('Location cannot exceed 120 characters'),
  body('applicationDate')
    .optional()
    .isISO8601()
    .withMessage('Application date must be a valid date'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage('Status must be one of: ' + APPLICATION_STATUSES.join(', ')),
  body('description')
    .optional()
    .isString()
    .isLength({ max: 3000 })
    .withMessage('Job description cannot exceed 3000 characters'),
  body('notes')
    .optional()
    .isString()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
  body('interviewDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('interviewDetails')
    .optional()
    .isString()
    .isLength({ max: 1000 })
    .withMessage('Interview details cannot exceed 1000 characters'),
];

// All application routes require authentication
router.use(protect);

// Must be declared before /:id so "stats" is not captured as an ObjectId
router.get('/stats', getStats);

router
  .route('/')
  .get(getApplications)
  .post(applicationBodyValidators(false), validateRequest, createApplication);

router
  .route('/:id')
  .get(idValidator, validateRequest, getApplicationById)
  .put(idValidator, applicationBodyValidators(true), validateRequest, updateApplication)
  .delete(idValidator, validateRequest, deleteApplication);

module.exports = router;
