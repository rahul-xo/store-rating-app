import { Router } from 'express';
import prisma from '../lib/prisma';
import { validate } from '../middleware/validate';
import { createRatingSchema, updateRatingSchema } from '../schemas';
import { verifyToken, requireRole } from '../middleware/auth';
import { catchAsync } from '../utils/catchAsync';

const router = Router();

router.use(verifyToken, requireRole('NORMAL'));

router.get('/stores', catchAsync(async (req: any, res: any) => {
  const { search, sortBy, order } = req.query;
  const userId = req.user!.id;

  const where: any = {};
  if (search) {
    const searchStr = String(search);
    where.OR = [
      { name: { contains: searchStr, mode: 'insensitive' } },
      { address: { contains: searchStr, mode: 'insensitive' } }
    ];
  }

  const stores = await prisma.store.findMany({ where });

  const storesWithRatings = await Promise.all(stores.map(async (store) => {
    const agg = await prisma.rating.aggregate({
      where: { storeId: store.id },
      _avg: { rating: true }
    });
    const userRating = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId: store.id } }
    });
    return {
      storeId: store.id,
      storeName: store.name,
      address: store.address,
      overallRating: agg._avg.rating || 0,
      userRating: userRating ? userRating.rating : null
    };
  }));

  if (sortBy === 'name' || sortBy === 'address' || sortBy === 'overallRating') {
    storesWithRatings.sort((a: any, b: any) => {
      let valA = a[sortBy];
      let valB = b[sortBy];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return order === 'desc' ? 1 : -1;
      if (valA > valB) return order === 'desc' ? -1 : 1;
      return 0;
    });
  }

  res.json({ data: storesWithRatings, message: 'success' });
}));

router.post('/ratings', validate(createRatingSchema), catchAsync(async (req: any, res: any) => {
  const { storeId, rating } = req.body;
  const userId = req.user!.id;

  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) {
    return res.status(404).json({ error: 'Store not found' });
  }

  const existingRating = await prisma.rating.findUnique({
    where: { userId_storeId: { userId, storeId } }
  });

  if (existingRating) {
    return res.status(409).json({ error: 'You have already rated this store' });
  }

  const newRating = await prisma.rating.create({
    data: { userId, storeId, rating }
  });

  res.json({ data: newRating, message: 'Rating submitted successfully' });
}));

router.patch('/ratings/:storeId', validate(updateRatingSchema), catchAsync(async (req: any, res: any) => {
  const storeId = parseInt(req.params.storeId);
  const { rating } = req.body;
  const userId = req.user!.id;

  if (isNaN(storeId)) return res.status(400).json({ error: 'Invalid storeId' });

  const existingRating = await prisma.rating.findUnique({
    where: { userId_storeId: { userId, storeId } }
  });

  if (!existingRating) {
    return res.status(404).json({ error: 'Rating not found for this store' });
  }

  const updatedRating = await prisma.rating.update({
    where: { userId_storeId: { userId, storeId } },
    data: { rating }
  });

  res.json({ data: updatedRating, message: 'Rating updated successfully' });
}));

export default router;
