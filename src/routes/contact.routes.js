import { Router } from 'express';

import { submitContact } from '../controllers/contact.controller.js';

import { contactLimiter } from '../middlewares/rateLimit.middleware.js';

import { validateRequest } from '../middlewares/validation.middleware.js';

import { contactValidator } from '../validators/contact.validator.js';

const router = Router();

// PUBLIC CONTACT FORM

// POST /contact
router.post(
  '/',
  contactLimiter,
  contactValidator,
  validateRequest,
  submitContact,
);

export default router;
