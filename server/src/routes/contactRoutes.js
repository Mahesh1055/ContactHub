import { Router } from 'express';
import {
  createContact,
  getContact,
  listContacts,
  listTrash,
  moveToTrash,
  restoreContact,
  toggleFavorite,
  updateContact,
} from '../controllers/contactController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  contactIdSchema,
  createContactSchema,
  listContactsSchema,
  updateContactSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);
router.get('/trash', listTrash);
router.get('/', validate(listContactsSchema), listContacts);
router.post('/', validate(createContactSchema), createContact);
router.get('/:id', validate(contactIdSchema), getContact);
router.patch('/:id', validate(updateContactSchema), updateContact);
router.delete('/:id', validate(contactIdSchema), moveToTrash);
router.patch('/:id/restore', validate(contactIdSchema), restoreContact);
router.patch('/:id/favorite', validate(contactIdSchema), toggleFavorite);

export default router;
