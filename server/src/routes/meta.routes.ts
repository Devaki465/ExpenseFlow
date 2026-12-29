import { Router } from 'express';
import { CATEGORIES_BY_TYPE } from '../config/categories.js';

export const metaRouter = Router();

metaRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ExpenseFlow API',
    currency: 'INR',
    timestamp: new Date().toISOString(),
  });
});

metaRouter.get('/categories', (_req, res) => {
  res.json({
    income: [...CATEGORIES_BY_TYPE.income],
    expense: [...CATEGORIES_BY_TYPE.expense],
  });
});
