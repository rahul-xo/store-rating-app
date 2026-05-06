import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { validate } from '../middleware/validate';
import { userSignupSchema, loginSchema, updatePasswordSchema } from '../schemas';
import { verifyToken } from '../middleware/auth';
import { catchAsync } from '../utils/catchAsync';

const router = Router();

router.post('/signup', validate(userSignupSchema), catchAsync(async (req: any, res: any) => {
  const { name, email, password, address } = req.body;
  
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, address, role: 'NORMAL' },
  });

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET as string,
    { expiresIn: '7d' }
  );

  const { password: _, ...userInfo } = user;
  res.json({ data: { user: userInfo, token }, message: 'success' });
}));

router.post('/login', validate(loginSchema), catchAsync(async (req: any, res: any) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET as string,
    { expiresIn: '7d' }
  );

  const { password: _, ...userInfo } = user;
  res.json({ data: { user: userInfo, token }, message: 'success' });
}));

router.patch('/password', verifyToken, validate(updatePasswordSchema), catchAsync(async (req: any, res: any) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user!.id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    return res.status(400).json({ error: 'Incorrect current password' });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  res.json({ data: null, message: 'Password updated successfully' });
}));

export default router;
