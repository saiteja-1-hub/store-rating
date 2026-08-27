import { body, query, validationResult } from 'express-validator';

// Central handler: runs after any set of express-validator checks and turns
// failures into a consistent 400 response shape.
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const nameRule = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters long.');

const addressRule = body('address')
  .trim()
  .isLength({ min: 1, max: 400 })
  .withMessage('Address is required and cannot exceed 400 characters.');

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('Must be a valid email address.')
  .normalizeEmail();

// 8-16 chars, at least one uppercase letter, at least one special character
const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8-16 characters long.')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter.')
  .matches(/[!@#$%^&*(),.?":{}|<>_\-+=\[\];'`~\\/]/)
  .withMessage('Password must contain at least one special character.');

export const validateSignup = [nameRule, addressRule, emailRule, passwordRule, handleValidation];

// Admin creating a user (normal user, admin, or store owner) — same rules
export const validateAdminCreateUser = [
  nameRule,
  addressRule,
  emailRule,
  passwordRule,
  body('role')
    .isIn(['ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
    .withMessage('Role must be one of ADMIN, NORMAL_USER, STORE_OWNER.'),
  handleValidation,
];

export const validateCreateStore = [
  nameRule,
  addressRule,
  emailRule,
  body('ownerId').notEmpty().withMessage('ownerId is required.'),
  handleValidation,
];

export const validateLogin = [
  emailRule,
  body('password').notEmpty().withMessage('Password is required.'),
  handleValidation,
];

export const validatePasswordUpdate = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .isLength({ min: 8, max: 16 })
    .withMessage('New password must be 8-16 characters long.')
    .matches(/[A-Z]/)
    .withMessage('New password must contain at least one uppercase letter.')
    .matches(/[!@#$%^&*(),.?":{}|<>_\-+=\[\];'`~\\/]/)
    .withMessage('New password must contain at least one special character.'),
  handleValidation,
];

export const validateRating = [
  body('value')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating value must be an integer between 1 and 5.'),
  handleValidation,
];

export const validateSortQuery = (allowedFields) => [
  query('sortBy')
    .optional()
    .isIn(allowedFields)
    .withMessage(`sortBy must be one of: ${allowedFields.join(', ')}`),
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('order must be "asc" or "desc"'),
  handleValidation,
];
