import Contact from '../models/Contact.js';

export async function listContacts(req, res) {
  const { search, category, favorite, sort, order, page, limit } = req.validated.query;
  const filter = { user: req.user.id, deletedAt: null };
  if (category) filter.category = category;
  if (favorite) filter.isFavorite = favorite === 'true';
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escapedSearch, $options: 'i' } },
      { email: { $regex: escapedSearch, $options: 'i' } },
      { company: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  const direction = order === 'desc' ? -1 : 1;
  const [contacts, total] = await Promise.all([
    Contact.find(filter)
      .sort({ [sort]: direction, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Contact.countDocuments(filter),
  ]);

  res.json({ contacts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function createContact(req, res) {
  const contact = await Contact.create({ ...req.validated.body, user: req.user.id });
  res.status(201).json({ contact });
}

export async function getContact(req, res) {
  const contact = await Contact.findOne({
    _id: req.validated.params.id,
    user: req.user.id,
    deletedAt: null,
  });
  if (!contact) return res.status(404).json({ message: 'Contact not found.' });
  return res.json({ contact });
}

export async function updateContact(req, res) {
  const contact = await Contact.findOneAndUpdate(
    { _id: req.validated.params.id, user: req.user.id, deletedAt: null },
    req.validated.body,
    { new: true, runValidators: true },
  );
  if (!contact) return res.status(404).json({ message: 'Contact not found.' });
  return res.json({ contact });
}

export async function moveToTrash(req, res) {
  const contact = await Contact.findOneAndUpdate(
    { _id: req.validated.params.id, user: req.user.id, deletedAt: null },
    { deletedAt: new Date() },
    { new: true },
  );
  if (!contact) return res.status(404).json({ message: 'Contact not found.' });
  return res.json({ contact });
}

export async function listTrash(req, res) {
  const contacts = await Contact.find({ user: req.user.id, deletedAt: { $ne: null } })
    .sort({ deletedAt: -1 });
  res.json({ contacts });
}

export async function restoreContact(req, res) {
  const contact = await Contact.findOneAndUpdate(
    { _id: req.validated.params.id, user: req.user.id, deletedAt: { $ne: null } },
    { deletedAt: null },
    { new: true },
  );
  if (!contact) return res.status(404).json({ message: 'Trashed contact not found.' });
  return res.json({ contact });
}

export async function toggleFavorite(req, res) {
  const contact = await Contact.findOne({
    _id: req.validated.params.id,
    user: req.user.id,
    deletedAt: null,
  });
  if (!contact) return res.status(404).json({ message: 'Contact not found.' });

  contact.isFavorite = !contact.isFavorite;
  await contact.save();
  return res.json({ contact });
}
