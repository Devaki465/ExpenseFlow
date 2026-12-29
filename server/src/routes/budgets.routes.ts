import { Router } from 'express';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  deleteBudget,
  getBudgetsForMonth,
  upsertBudget,
} from '../services/budget.service.js';
import {
  type BudgetQueryInput,
  budgetQuerySchema,
  upsertBudgetSchema,
} from '../validators/budget.schema.js';

export const budgetsRouter = Router();

budgetsRouter.get('/', validateQuery(budgetQuerySchema), async (_req, res, next) => {
  try {
    const { month } = res.locals.query as BudgetQueryInput;
    const data = await getBudgetsForMonth(month);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

budgetsRouter.put('/', validateBody(upsertBudgetSchema), async (req, res, next) => {
  try {
    const budget = await upsertBudget(req.body);
    res.json(budget);
  } catch (error) {
    next(error);
  }
});

budgetsRouter.delete('/:id', async (req, res, next) => {
  try {
    await deleteBudget(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
