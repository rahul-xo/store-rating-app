import { z } from 'zod';

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must be at most 16 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const userSignupSchema = z.object({
  body: z.object({
    name: z.string().min(20, 'Name must be at least 20 characters').max(60, 'Name must be at most 60 characters'),
    email: z.string().email('Invalid email format'),
    password: passwordSchema,
    address: z.string().max(400, 'Address must be at most 400 characters'),
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string()
  })
});

export const updatePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string(),
    newPassword: passwordSchema
  })
});

export const adminCreateUserSchema = z.object({
  body: z.object({
    name: z.string().min(20).max(60),
    email: z.string().email(),
    password: passwordSchema,
    address: z.string().max(400),
    role: z.enum(['ADMIN', 'NORMAL', 'STORE_OWNER']),
    storeName: z.string().optional(),
    storeEmail: z.string().email().optional(),
    storeAddress: z.string().optional()
  }).superRefine((data, ctx) => {
    if (data.role === 'STORE_OWNER') {
      if (!data.storeName) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "storeName is required for STORE_OWNER", path: ["storeName"]});
      if (!data.storeEmail) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "storeEmail is required for STORE_OWNER", path: ["storeEmail"]});
      if (!data.storeAddress) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "storeAddress is required for STORE_OWNER", path: ["storeAddress"]});
    }
  })
});

export const createRatingSchema = z.object({
  body: z.object({
    storeId: z.number().int().positive(),
    rating: z.number().int().min(1).max(5)
  })
});

export const updateRatingSchema = z.object({
  params: z.object({
    storeId: z.string() // comes from URL
  }),
  body: z.object({
    rating: z.number().int().min(1).max(5)
  })
});
