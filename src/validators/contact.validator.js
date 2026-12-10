import { body } from 'express-validator';

// --------------------------------------
// CONTACT FORM
// POST /contact
// --------------------------------------

const CONTACT_REASONS = [
  'music',
  'design',
  'web',
  'audiovisual',
  'collaboration',
  'other',
];

export const contactValidator = [
  // NAME
  body('name')
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  // EMAIL
  body('email')
    .isString()
    .withMessage('Email must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isEmail()
    .withMessage('Email must be valid')
    .bail()
    .isLength({ max: 254 })
    .withMessage('Email must not exceed 254 characters'),

  // SUBJECT (OPTIONAL)
  body('subject')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Subject must be a string')
    .bail()
    .trim()
    .isIn(CONTACT_REASONS)
    .withMessage('Invalid contact reason'),

  // MESSAGE
  body('message')
    .isString()
    .withMessage('Message must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .bail()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Message must be between 10 and 5000 characters'),

  // PRIVACY POLICY ACKNOWLEDGEMENT
  body('privacyAcknowledged')
    .custom((value) => value === true || value === 'true')
    .withMessage('Privacy policy acknowledgement is required'),

  // TURNSTILE TOKEN (REQUIRED UNLESS HONEYPOT IS FILLED)
  body('turnstileToken')
    .if(
      (value, { req }) =>
        !(typeof req.body.website === 'string' && req.body.website.trim()),
    )
    .isString()
    .withMessage('Turnstile token must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Turnstile token is required')
    .bail()
    .isLength({ max: 2048 })
    .withMessage('Turnstile token must not exceed 2048 characters'),

  // HONEYPOT
  // A filled field is intentionally not rejected here.
  // It will be handled silently by the contact controller.
  body('website')
    .optional()
    .isString()
    .withMessage('Invalid website field')
    .bail()
    .isLength({ max: 200 })
    .withMessage('Invalid website field'),
];
