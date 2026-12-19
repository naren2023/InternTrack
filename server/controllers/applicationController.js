const mongoose = require('mongoose');
const Application = require('../models/Application');

const STATUS_COLORS = {
  Applied: '#3b82f6',
  Shortlisted: '#8b5cf6',
  Interview: '#f59e0b',
  Rejected: '#ef4444',
  Selected: '#10b981',
};

const ALLOWED_SORT_FIELDS = {
  applicationDate: 'applicationDate',
  createdAt: 'createdAt',
  interviewDate: 'interviewDate',
  companyName: 'companyName',
  status: 'status',
};

// Escape user input before building regex queries
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildApplicationPayload = (body) => {
  const fields = [
    'companyName',
    'jobRole',
    'jobType',
    'location',
    'applicationDate',
    'status',
    'description',
    'notes',
    'interviewDate',
    'interviewDetails',
  ];

  const payload = {};
  for (const field of fields) {
    if (body[field] !== undefined) {
      if (field === 'interviewDate' && (body[field] === '' || body[field] === null)) {
        payload[field] = null;
      } else {
        payload[field] = body[field];
      }
    }
  }
  return payload;
};

// @desc    Get all applications for logged-in user (search, filter, sort)
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res, next) => {
  try {
    const {
      search = '',
      status = '',
      jobType = '',
      hasInterview = '',
      sortBy = 'applicationDate',
      order = 'desc',
    } = req.query;

    const filter = { userId: req.user._id };
    const andConditions = [];

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (jobType && jobType !== 'All') {
      filter.jobType = jobType;
    }

    if (hasInterview === 'true') {
      andConditions.push({
        $or: [{ interviewDate: { $ne: null } }, { status: 'Interview' }],
      });
    } else if (hasInterview === 'false') {
      andConditions.push({
        interviewDate: null,
        status: { $ne: 'Interview' },
      });
    }

    if (search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      andConditions.push({
        $or: [
          { companyName: regex },
          { jobRole: regex },
          { location: regex },
          { notes: regex },
        ],
      });
    }

    const sortField = Object.prototype.hasOwnProperty.call(ALLOWED_SORT_FIELDS, sortBy)
      ? ALLOWED_SORT_FIELDS[sortBy]
      : 'applicationDate';
    const sortDir = order === 'asc' ? 1 : -1;
    const sort = { [sortField]: sortDir };
    sort[sortField === 'createdAt' ? '_id' : 'createdAt'] = -1;

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const applications = await Application.find(filter).sort(sort);

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get dashboard statistics for logged-in user
// @route   GET /api/applications/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);

    const statusAggregation = await Application.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const counts = {
      Applied: 0,
      Shortlisted: 0,
      Interview: 0,
      Rejected: 0,
      Selected: 0,
    };

    for (const row of statusAggregation) {
      if (Object.prototype.hasOwnProperty.call(counts, row._id)) {
        counts[row._id] = row.count;
      }
    }

    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    const progressed =
      counts.Shortlisted + counts.Interview + counts.Rejected + counts.Selected;
    const responseRate = total > 0 ? Math.round((progressed / total) * 100) : 0;

    const statusDistribution = Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name],
    }));

    // Monthly trend over the last 6 months
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const monthlyAgg = await Application.aggregate([
      {
        $match: {
          userId: userObjectId,
          applicationDate: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthlyMap = new Map(
      monthlyAgg.map((m) => [`${m._id.year}-${m._id.month}`, m.count])
    );

    const monthlyTrend = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      monthlyTrend.push({
        month: d.toLocaleString('en-US', { month: 'short' }),
        count: monthlyMap.get(key) || 0,
      });
    }

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [recentApplications, upcomingInterviews] = await Promise.all([
      Application.find({ userId: req.user._id })
        .sort({ applicationDate: -1, createdAt: -1 })
        .limit(5),
      Application.find({
        userId: req.user._id,
        interviewDate: { $gte: startOfToday },
      })
        .sort({ interviewDate: 1 })
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        applied: counts.Applied,
        shortlisted: counts.Shortlisted,
        interview: counts.Interview,
        rejected: counts.Rejected,
        selected: counts.Selected,
        responseRate,
        statusDistribution,
        monthlyTrend,
        recentApplications,
        upcomingInterviews,
      },
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this application',
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Create a new application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res, next) => {
  try {
    const payload = buildApplicationPayload(req.body);
    const application = await Application.create({
      ...payload,
      userId: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Application created successfully',
      application,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Update an existing application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this application',
      });
    }

    const payload = buildApplicationPayload(req.body);
    Object.assign(application, payload);
    await application.save();

    return res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      application,
    });
  } catch (err) {
    return next(err);
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this application',
      });
    }

    await application.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
      deletedId: req.params.id,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getApplications,
  getStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};
