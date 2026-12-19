const express = require('express');
const { body, param, query } = require('express-validator');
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

const allowedApplicationQueryParams = new Set([
  'search',
  'status',
  'jobType',
  'hasInterview',
  'sortBy',
  'order',
]);

const rejectUnknownApplicationQueryParams = (req, res, next) => {
  const unknownParams = Object.keys(req.query).filter(
    (key) => !allowedApplicationQueryParams.has(key)
  );
  if (unknownParams.length > 0) {
    const errors = unknownParams.map((field) => ({
      field,
      message: `Unsupported query parameter: ${field}`,
    }));
    return res.status(400).json({
      success: false,
      message: errors[0].message,
      errors,
    });
  }
  return next();
};

const applicationQueryValidators = [
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a single string')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search cannot exceed 100 characters'),
  query('status')
    .optional()
    .isString()
    .withMessage('Status must be a single string')
    .bail()
    .isIn(['All', ...APPLICATION_STATUSES])
    .withMessage('Status must be All or a supported application status'),
  query('jobType')
    .optional()
    .isString()
    .withMessage('Job type must be a single string')
    .bail()
    .isIn(['All', ...JOB_TYPES])
    .withMessage('Job type must be All or a supported job type'),
  query('hasInterview')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('hasInterview must be true or false'),
  query('sortBy')
    .optional()
    .isIn(['applicationDate', 'createdAt', 'interviewDate', 'companyName', 'status'])
    .withMessage('sortBy must be a supported application field'),
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('order must be asc or desc'),
];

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
  .get(
    rejectUnknownApplicationQueryParams,
    applicationQueryValidators,
    validateRequest,
    getApplications
  )
  .post(applicationBodyValidators(false), validateRequest, createApplication);

router
  .route('/:id')
  .get(idValidator, validateRequest, getApplicationById)
  .put(idValidator, applicationBodyValidators(true), validateRequest, updateApplication)
  .delete(idValidator, validateRequest, deleteApplication);

module.exports = router;
