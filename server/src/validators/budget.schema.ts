import { z } from 'zod';
import { EXPENSE_CATEGORIES, TRANSACTION_TYPES } from '../config/categories.js';

export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export const budgetQuerySchema = z.object({
  month: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? 'month query parameter is required'
          : 'month must be a string',
    })
    .trim()
    .regex(MONTH_REGEX, 'month must be in YYYY-MM format'),
});

export const upsertBudgetSchema = z.object({
  month: z.string().trim().regex(MONTH_REGEX, 'month must be in YYYY-MM format'),
  category: z.enum(EXPENSE_CATEGORIES, {
    error: 'Category must be a valid expense category',
  }),
  limit: z
    .number({ error: 'Budget limit must be a number' })
    .refine(Number.isFinite, 'Budget limit must be a finite number')
    .positive('Budget limit must be greater than 0')
    .max(100_000_000, 'Budget limit exceeds maximum allowed limit'),
});

export const analyticsSummaryQuerySchema = z.object({
  month: z
    .string()
    .trim()
    .regex(MONTH_REGEX, 'month must be in YYYY-MM format')
    .optional(),
});

export const analyticsMonthlyQuerySchema = z.object({
  months: z.coerce
    .number()
    .int()
    .min(1, 'months must be at least 1')
    .max(24, 'months cannot exceed 24')
    .default(6),
  endMonth: z
    .string()
    .trim()
    .regex(MONTH_REGEX, 'endMonth must be in YYYY-MM format')
    .optional(),
});

export const analyticsCategoriesQuerySchema = z.object({
  month: z
    .string()
    .trim()
    .regex(MONTH_REGEX, 'month must be in YYYY-MM format')
    .optional(),
  type: z.enum(TRANSACTION_TYPES).default('expense'),
});

export type UpsertBudgetInput = z.infer<typeof upsertBudgetSchema>;
export type BudgetQueryInput = z.infer<typeof budgetQuerySchema>;
export type AnalyticsSummaryQueryInput = z.infer<typeof analyticsSummaryQuerySchema>;
export type AnalyticsMonthlyQueryInput = z.infer<typeof analyticsMonthlyQuerySchema>;
export type AnalyticsCategoriesQueryInput = z.infer<typeof analyticsCategoriesQuerySchema>;
