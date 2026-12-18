import Contact from '../models/Contact.js';

export async function getStats(req, res) {
  const [active, trashed] = await Promise.all([
    Contact.aggregate([
      { $match: { user: req.user._id, deletedAt: null } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          favorites: { $sum: { $cond: ['$isFavorite', 1, 0] } },
          categories: { $push: '$category' },
        },
      },
    ]),
    Contact.countDocuments({ user: req.user.id, deletedAt: { $ne: null } }),
  ]);

  const totals = active[0] || { total: 0, favorites: 0, categories: [] };
  const byCategory = totals.categories.reduce((counts, category) => {
    counts[category] = (counts[category] || 0) + 1;
    return counts;
  }, {});

  res.json({
    stats: {
      total: totals.total,
      favorites: totals.favorites,
      trashed,
      byCategory,
    },
  });
}
