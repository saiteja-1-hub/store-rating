import bcrypt from 'bcryptjs';
import prisma from '../config/prismaClient.js';

const SALT_ROUNDS = 10;

// GET /api/admin/dashboard-stats
export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    return res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch dashboard stats.', error: error.message });
  }
};

// POST /api/admin/users — create a normal user, admin user, or store owner
export const createUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: { name, email, password: hashed, address, role },
    });

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create user.', error: error.message });
  }
};

// GET /api/admin/users?search=&role=&sortBy=&order=
// Filters by Name, Email, Address (via `search`) and Role, with sorting.
export const listUsers = async (req, res) => {
  const { search, role, sortBy = 'name', order = 'asc' } = req.query;

  try {
    const where = {
      AND: [
        role ? { role } : {},
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { address: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    };

    const users = await prisma.user.findMany({
      where,
      orderBy: { [sortBy]: order },
      include: { store: { include: { ratings: true } } },
    });

    const formatted = users.map((u) => {
      let storeRating = null;
      if (u.role === 'STORE_OWNER' && u.store) {
        const total = u.store.ratings.length;
        storeRating =
          total > 0
            ? Number((u.store.ratings.reduce((acc, r) => acc + r.value, 0) / total).toFixed(1))
            : null;
      }
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        address: u.address,
        role: u.role,
        rating: storeRating, // only meaningful for STORE_OWNER
        createdAt: u.createdAt,
      };
    });

    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch users.', error: error.message });
  }
};

// GET /api/admin/users/:id — full detail view for a single user
export const getUserDetail = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { store: { include: { ratings: true } } },
    });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    let storeRating = null;
    if (user.role === 'STORE_OWNER' && user.store) {
      const total = user.store.ratings.length;
      storeRating =
        total > 0
          ? Number((user.store.ratings.reduce((acc, r) => acc + r.value, 0) / total).toFixed(1))
          : null;
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      rating: storeRating,
      createdAt: user.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch user.', error: error.message });
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    return res.json({ message: 'User deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete user.', error: error.message });
  }
};

// GET /api/admin/store-owners/available — store owners not yet assigned to a store
export const listAvailableStoreOwners = async (req, res) => {
  try {
    const owners = await prisma.user.findMany({
      where: { role: 'STORE_OWNER', store: null },
      select: { id: true, name: true, email: true },
    });
    return res.json(owners);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch store owners.', error: error.message });
  }
};

// POST /api/admin/stores — create a store and assign an existing STORE_OWNER
export const createStore = async (req, res) => {
  const { name, email, address, ownerId } = req.body;

  try {
    const owner = await prisma.user.findUnique({ where: { id: ownerId }, include: { store: true } });
    if (!owner || owner.role !== 'STORE_OWNER') {
      return res.status(400).json({ message: 'ownerId must reference an existing STORE_OWNER user.' });
    }
    if (owner.store) {
      return res.status(409).json({ message: 'This store owner already manages a store.' });
    }

    const existingStoreEmail = await prisma.store.findUnique({ where: { email } });
    if (existingStoreEmail) {
      return res.status(409).json({ message: 'A store with this email already exists.' });
    }

    const store = await prisma.store.create({
      data: { name, email, address, ownerId },
    });

    return res.status(201).json(store);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create store.', error: error.message });
  }
};

// GET /api/admin/stores?search=&sortBy=&order=
export const listStoresAdmin = async (req, res) => {
  const { search, sortBy = 'name', order = 'asc' } = req.query;

  try {
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const sortableDirectly = ['name', 'email', 'address', 'createdAt'];

    const stores = await prisma.store.findMany({
      where,
      orderBy: sortableDirectly.includes(sortBy) ? { [sortBy]: order } : { name: 'asc' },
      include: { ratings: true, owner: { select: { name: true, email: true } } },
    });

    let formatted = stores.map((s) => {
      const total = s.ratings.length;
      const avg = total > 0 ? Number((s.ratings.reduce((a, r) => a + r.value, 0) / total).toFixed(1)) : null;
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        rating: avg,
        totalRatings: total,
        ownerName: s.owner?.name || null,
        ownerEmail: s.owner?.email || null,
        createdAt: s.createdAt,
      };
    });

    if (sortBy === 'rating') {
      formatted = formatted.sort((a, b) => {
        const av = a.rating ?? -1;
        const bv = b.rating ?? -1;
        return order === 'desc' ? bv - av : av - bv;
      });
    }

    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch stores.', error: error.message });
  }
};

// DELETE /api/admin/stores/:id
export const deleteStore = async (req, res) => {
  try {
    await prisma.store.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Store deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete store.', error: error.message });
  }
};
