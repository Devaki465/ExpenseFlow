import { Router } from 'express';
import { validateQuery } from '../middleware/validate.js';
import {
  getCategoryBreakdown,
  getDashboardSummary,
  getMonthlyTrend,
} from '../services/analytics.service.js';
import {
  type AnalyticsCategoriesQueryInput,
  analyticsCategoriesQuerySchema,
  type AnalyticsMonthlyQueryInput,
  analyticsMonthlyQuerySchema,
  type AnalyticsSummaryQueryInput,
  analyticsSummaryQuerySchema,
} from '../validators/budget.schema.js';

export const analyticsRouter = Router();

analyticsRouter.get(
  '/summary',
  validateQuery(analyticsSummaryQuerySchema),
  async (_req, res, next) => {
    try {
      const { month } = res.locals.query as AnalyticsSummaryQueryInput;
      const summary = await getDashboardSummary(month);
      res.json(summary);
    } catch (error) {
      next(error);
    }
  }
);

analyticsRouter.get(
  '/monthly',
  validateQuery(analyticsMonthlyQuerySchema),
  async (_req, res, next) => {
    try {
      const { months, endMonth } = res.locals.query as AnalyticsMonthlyQueryInput;
      const series = await getMonthlyTrend(months, endMonth);
      res.json({ months: series });
    } catch (error) {
      next(error);
    }
  }
);

analyticsRouter.get(
  '/categories',
  validateQuery(analyticsCategoriesQuerySchema),
  async (_req, res, next) => {
    try {
      const { month, type } = res.locals.query as AnalyticsCategoriesQueryInput;
      const breakdown = await getCategoryBreakdown(month, type);
      res.json(breakdown);
    } catch (error) {
      next(error);
    }
  }
);
