import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const validate = (schema: z.ZodTypeAny) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const zodError = error as any;
        return res.status(400).json({
          error: 'Validation failed',
          details: zodError.errors.map((e: any) => ({ path: e.path.join('.'), message: e.message })),
        });
      }
      next(error);
    }
  };
};
