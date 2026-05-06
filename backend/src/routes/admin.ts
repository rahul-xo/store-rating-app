import { Router } from 'express';
import bcrypt from 'bcrypt';
import prisma from '../lib/prisma';
import { validate } from '../middleware/validate';
import { adminCreateUserSchema } from '../schemas';
import { verifyToken, requireRole } from '../middleware/auth';
import { catchAsync } from '../utils/catchAsync';

const router = Router();

router.use(verifyToken, requireRole('ADMIN'));

router.get('/dashboard', catchAsync(async (req: any, res: any) => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count({ where: { role: { in: ['NORMAL', 'ADMIN'] } } }),
    prisma.store.count(),
    prisma.rating.count()
  ]);

  res.json({ data: { totalUsers, totalStores, totalRatings }, message: 'success' });
}));

router.post('/users', validate(adminCreateUserSchema), catchAsync(async (req: any, res: any) => {
  const { name, email, password, address, role, storeName, storeEmail, storeAddress } = req.body;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(409).json({ error: 'User email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  if (role === 'STORE_OWNER') {
    if (!storeEmail) return res.status(400).json({ error: 'Store email required' });
    const existingStore = await prisma.store.findUnique({ where: { email: storeEmail } });
    if (existingStore) {
      return res.status(409).json({ error: 'Store email already exists' });
    }

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: { name, email, password: hashedPassword, address, role },
      });
      await tx.store.create({
        data: {
          name: storeName!,
          email: storeEmail!,
          address: storeAddress!,
          ownerId: newUser.id
        }
      });
      return newUser;
    });

    const { password: _, ...userInfo } = user;
    return res.json({ data: userInfo, message: 'Store owner created successfully' });
  }

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, address, role },
  });

  const { password: _, ...userInfo } = user;
  res.json({ data: userInfo, message: 'User created successfully' });
}));

router.get('/users', catchAsync(async (req: any, res: any) => {
  const { search, sortBy, order } = req.query;

  const where: any = { role: { in: ['NORMAL', 'ADMIN'] } };
  if (search) {
    const searchStr = String(search);
    where.OR = [
      { name: { contains: searchStr, mode: 'insensitive' } },
      { email: { contains: searchStr, mode: 'insensitive' } },
      { address: { contains: searchStr, mode: 'insensitive' } }
    ];
  }

  const orderBy: any = {};
  if (sortBy && ['name', 'email', 'address', 'role'].includes(String(sortBy))) {
    orderBy[String(sortBy)] = order === 'desc' ? 'desc' : 'asc';
  } else {
    orderBy.id = 'asc';
  }

  const users = await prisma.user.findMany({
    where,
    orderBy,
    select: { id: true, name: true, email: true, address: true, role: true, createdAt: true }
  });

  res.json({ data: users, message: 'success' });
}));

router.get('/users/:id', catchAsync(async (req: any, res: any) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) },
    select: { id: true, name: true, email: true, address: true, role: true, createdAt: true, store: true }
  });

  if (!user) return res.status(404).json({ error: 'User not found' });

  let storeAverageRating = null;
  if (user.role === 'STORE_OWNER' && user.store) {
    const agg = await prisma.rating.aggregate({
      where: { storeId: user.store.id },
      _avg: { rating: true }
    });
    storeAverageRating = agg._avg.rating;
  }

  res.json({ data: { ...user, storeAverageRating }, message: 'success' });
}));

router.get('/stores', catchAsync(async (req: any, res: any) => {
  const { search, sortBy, order } = req.query;

  const where: any = {};
  if (search) {
    const searchStr = String(search);
    where.OR = [
      { name: { contains: searchStr, mode: 'insensitive' } },
      { email: { contains: searchStr, mode: 'insensitive' } },
      { address: { contains: searchStr, mode: 'insensitive' } }
    ];
  }

  let orderBy: any = {};
  if (sortBy && ['name', 'email', 'address'].includes(String(sortBy))) {
    orderBy[String(sortBy)] = order === 'desc' ? 'desc' : 'asc';
  } else {
    orderBy.id = 'asc';
  }

  const stores = await prisma.store.findMany({ where, orderBy });
  
  const storesWithAvg = await Promise.all(stores.map(async (store) => {
    const agg = await prisma.rating.aggregate({
      where: { storeId: store.id },
      _avg: { rating: true }
    });
    return { ...store, averageRating: agg._avg.rating || 0 };
  }));

  if (sortBy === 'averageRating') {
    storesWithAvg.sort((a, b) => {
      return order === 'desc' ? b.averageRating - a.averageRating : a.averageRating - b.averageRating;
    });
  }

  res.json({ data: storesWithAvg, message: 'success' });
}));

export default router;
