import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createContactSchema,
  listContactsSchema,
  registerSchema,
} from '../src/validators/schemas.js';
import { validate } from '../src/middleware/validate.js';

test('registration normalizes email and accepts bcrypt-safe passwords', () => {
  const result = registerSchema.parse({
    body: { name: 'Alex Morgan', email: 'ALEX@example.com', password: 'password123' },
    params: {},
    query: {},
  });

  assert.equal(result.body.email, 'alex@example.com');
});

test('registration rejects passwords longer than bcrypt’s UTF-8 byte limit', () => {
  const result = registerSchema.safeParse({
    body: { name: 'Alex', email: 'alex@example.com', password: 'é'.repeat(37) },
    params: {},
    query: {},
  });

  assert.equal(result.success, false);
});

test('contact creation rejects owner fields from client input', () => {
  const result = createContactSchema.safeParse({
    body: { name: 'Alex', user: 'another-account' },
    params: {},
    query: {},
  });

  assert.equal(result.success, false);
});

test('contact list applies safe pagination defaults', () => {
  const result = listContactsSchema.parse({ body: {}, params: {}, query: {} });

  assert.equal(result.query.page, 1);
  assert.equal(result.query.limit, 20);
  assert.equal(result.query.sort, 'name');
});

test('GET validation treats an omitted request body as empty', () => {
  const request = {
    body: undefined,
    params: {},
    query: { sort: 'createdAt', order: 'desc', limit: '5' },
  };
  let validationError;

  validate(listContactsSchema)(request, {}, (error) => {
    validationError = error;
  });

  assert.equal(validationError, undefined);
  assert.equal(request.validated.query.sort, 'createdAt');
  assert.equal(request.validated.query.limit, 5);
});
