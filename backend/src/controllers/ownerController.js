import prisma from '../config/prismaClient.js';

// GET /api/owner/dashboard
// Returns the owner's store details, average rating, and the list of users
// who rated it.
export const getOwnerDashboard = async (req, res) => {
  const ownerId = req.user.userId;

  try {
    const store = await prisma.store.findUnique({
      where: { ownerId },
      include: {
        ratings: {
          include: { user: { select: { id: true, name: true, email: true, address: true } } },
          orderBy: { updatedAt: 'desc' },
        },
      },
    });

    if (!store) {
      return res.status(404).json({ message: 'No store is currently assigned to this account.' });
    }

    const totalRatings = store.ratings.length;
    const averageRating =
      totalRatings > 0
        ? Number((store.ratings.reduce((acc, r) => acc + r.value, 0) / totalRatings).toFixed(1))
        : null;

    const raters = store.ratings.map((r) => ({
      ratingId: r.id,
      value: r.value,
      submittedAt: r.updatedAt,
      user: r.user,
    }));

    return res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
      },
      averageRating,
      totalRatings,
      raters,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load owner dashboard.', error: error.message });
  }
};
