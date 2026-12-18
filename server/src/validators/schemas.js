import { z } from 'zod';
import { CONTACT_CATEGORIES } from '../models/Contact.js';

const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
    message: 'Password must be at most 72 UTF-8 bytes.',
  });

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(80),
    email: emailSchema,
    password: passwordSchema,
  }),
  params: z.object({}),
  query: z.object({}),
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1).max(72),
  }),
  params: z.object({}),
  query: z.object({}),
});

const contactFields = {
  name: z.string().trim().min(1).max(100),
  email: z.union([z.literal(''), emailSchema]).optional(),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(100).optional(),
  jobTitle: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(2000).optional(),
  category: z.enum(CONTACT_CATEGORIES).optional(),
  isFavorite: z.boolean().optional(),
};

const contactBody = z.object(contactFields).strict();

export const createContactSchema = z.object({
  body: contactBody,
  params: z.object({}),
  query: z.object({}),
});

export const updateContactSchema = z.object({
  body: contactBody.partial().refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update.',
  }),
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid contact ID.') }),
  query: z.object({}),
});

export const contactIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid contact ID.') }),
  query: z.object({}),
});

export const listContactsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().max(100).optional(),
    category: z.enum(CONTACT_CATEGORIES).optional(),
    favorite: z.enum(['true', 'false']).optional(),
    sort: z.enum(['name', 'createdAt', 'updatedAt', 'company']).default('name'),
    order: z.enum(['asc', 'desc']).default('asc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
});
