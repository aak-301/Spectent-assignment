const { BadRequestError } = require('../utils/errors');

/**
 * Middleware validation for creating work orders.
 */
exports.validateCreateWorkOrder = (req, res, next) => {
  const {
    machine_id,
    engineer_id,
    title,
    description,
    priority,
    estimated_hours,
    scheduled_date
  } = req.body;

  // 1. Verify existence of required fields
  if (
    machine_id === undefined ||
    engineer_id === undefined ||
    !title ||
    !description ||
    !priority ||
    estimated_hours === undefined ||
    !scheduled_date
  ) {
    throw new BadRequestError('All fields are required (machine_id, engineer_id, title, description, priority, estimated_hours, scheduled_date)');
  }

  // 2. Check estimated_hours is positive number
  const estHours = parseFloat(estimated_hours);
  if (isNaN(estHours) || estHours <= 0) {
    throw new BadRequestError('Estimated hours must be greater than 0');
  }

  // 3. Check scheduled_date format and past date constraints
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(scheduled_date)) {
    throw new BadRequestError('Scheduled date must be in YYYY-MM-DD format');
  }

  const todayStr = new Date().toISOString().split('T')[0];
  if (scheduled_date < todayStr) {
    throw new BadRequestError('Scheduled date cannot be in the past');
  }

  // 4. Validate priority values
  const allowedPriorities = ['Low', 'Medium', 'High', 'Critical'];
  if (!allowedPriorities.includes(priority)) {
    throw new BadRequestError(`Invalid priority value. Allowed: ${allowedPriorities.join(', ')}`);
  }

  next();
};

/**
 * Middleware validation for updating work orders.
 */
exports.validateUpdateWorkOrder = (req, res, next) => {
  const { status, actual_hours, completed_date } = req.body;

  // 1. Validate status
  if (status !== undefined) {
    const allowedStatuses = ['Open', 'Assigned', 'In Progress', 'Completed', 'Cancelled'];
    if (!allowedStatuses.includes(status)) {
      throw new BadRequestError(`Invalid status value. Allowed: ${allowedStatuses.join(', ')}`);
    }
  }

  // 2. Validate actual_hours
  if (actual_hours !== undefined) {
    const actHours = parseFloat(actual_hours);
    if (isNaN(actHours) || actHours < 0) {
      throw new BadRequestError('Actual hours cannot be negative');
    }
  }

  // 3. Business Rule: completed_date is required if status is Completed
  if (status === 'Completed') {
    if (!completed_date) {
      throw new BadRequestError('Completion date is required if status is set to Completed');
    }
  }

  next();
};
