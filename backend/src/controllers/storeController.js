import prisma from '../config/prismaClient.js';

// GET /api/stores?search=&sortBy=&order=
// Lists stores for the logged-in normal user, with overall rating and
// that user's own submitted rating (if any).
export const getStoresForUser = async (req, res) => {
  const { search, sortBy = 'name', order = 'asc' } = req.query;
  const userId = req.user.userId;

  try {
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const sortableDirectly = ['name', 'address', 'createdAt'];

    const stores = await prisma.store.findMany({
      where,
      orderBy: sortableDirectly.includes(sortBy) ? { [sortBy]: order } : { name: 'asc' },
      include: { ratings: true },
    });

    let formatted = stores.map((store) => {
      const totalRatings = store.ratings.length;
      const avgRating =
        totalRatings > 0
          ? Number((store.ratings.reduce((acc, curr) => acc + curr.value, 0) / totalRatings).toFixed(1))
          : null;

      const userRating = store.ratings.find((r) => r.userId === userId)?.value ?? null;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating: avgRating,
        totalRatings,
        userSubmittedRating: userRating,
      };
    });

    if (sortBy === 'overallRating') {
      formatted = formatted.sort((a, b) => {
        const av = a.overallRating ?? -1;
        const bv = b.overallRating ?? -1;
        return order === 'desc' ? bv - av : av - bv;
      });
    }

    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve stores.', error: error.message });
  }
};

// POST /api/stores/:storeId/rate  { value: 1-5 }
// Submits a new rating or updates the existing one (upsert on [userId, storeId]).
export const submitRating = async (req, res) => {
  const { storeId } = req.params;
  const { value } = req.body;
  const userId = req.user.userId;

  try {
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) return res.status(404).json({ message: 'Store not found.' });

    const rating = await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: { value },
      create: { userId, storeId, value },
    });

    return res.status(200).json(rating);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to submit rating.', error: error.message });
  }
};

// DELETE /api/stores/:storeId/rate — remove the current user's rating for a store
export const deleteRating = async (req, res) => {
  const { storeId } = req.params;
  const userId = req.user.userId;

  try {
    await prisma.rating.delete({ where: { userId_storeId: { userId, storeId } } });
    return res.json({ message: 'Rating removed.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete rating.', error: error.message });
  }
};
