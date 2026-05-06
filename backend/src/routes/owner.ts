import { Router } from 'express';
import prisma from '../lib/prisma';
import { verifyToken, requireRole } from '../middleware/auth';
import { catchAsync } from '../utils/catchAsync';

const router = Router();

router.use(verifyToken, requireRole('STORE_OWNER'));

router.get('/dashboard', catchAsync(async (req: any, res: any) => {
  const userId = req.user!.id;

  const store = await prisma.store.findUnique({ where: { ownerId: userId } });
  if (!store) {
    return res.status(404).json({ error: 'Store not found for this owner' });
  }

  const agg = await prisma.rating.aggregate({
    where: { storeId: store.id },
    _avg: { rating: true }
  });

  const ratings = await prisma.rating.findMany({
    where: { storeId: store.id },
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' }
  });

  const ratedUsers = ratings.map((r) => ({
    userName: r.user.name,
    userEmail: r.user.email,
    rating: r.rating,
    submittedAt: r.createdAt
  }));

  res.json({
    data: {
      averageRating: agg._avg.rating || 0,
      ratedUsers
    },
    message: 'success'
  });
}));

export default router;
