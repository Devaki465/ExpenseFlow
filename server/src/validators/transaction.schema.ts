import { z } from 'zod';
import { isValidCategoryForType, TRANSACTION_TYPES } from '../config/categories.js';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function isRealCalendarDate(dateStr: string): boolean {
  if (!ISO_DATE_REGEX.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

const baseTransactionFields = {
  type: z.enum(TRANSACTION_TYPES),
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(80, 'Title must be at most 80 characters'),
  amount: z
    .number({ error: 'Amount must be a number' })
    .refine(Number.isFinite, 'Amount must be a finite number')
    .positive('Amount must be greater than 0')
    .max(100_000_000, 'Amount exceeds maximum allowed limit'),
  category: z.string().trim().min(1, 'Category is required'),
  date: z
    .string()
    .trim()
    .refine(isRealCalendarDate, 'Date must be a valid YYYY-MM-DD calendar date'),
  notes: z
    .string()
    .trim()
    .max(300, 'Notes must be at most 300 characters')
    .optional(),
};

export const createTransactionSchema = z
  .object(baseTransactionFields)
  .superRefine((data, ctx) => {
    if (!isValidCategoryForType(data.type, data.category)) {
      ctx.addIssue({
        code: 'custom',
        path: ['category'],
        message: `Category "${data.category}" is not valid for ${data.type} transactions`,
      });
    }
  });

export const updateTransactionSchema = z
  .object({
    type: baseTransactionFields.type.optional(),
    title: baseTransactionFields.title.optional(),
    amount: baseTransactionFields.amount.optional(),
    category: baseTransactionFields.category.optional(),
    date: baseTransactionFields.date.optional(),
    notes: z.union([baseTransactionFields.notes, z.null()]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const transactionQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    type: z.enum(TRANSACTION_TYPES).optional(),
    category: z.string().trim().min(1).max(50).optional(),
    month: z
      .string()
      .trim()
      .regex(MONTH_REGEX, 'Month must be in YYYY-MM format')
      .optional(),
    startDate: z
      .string()
      .trim()
      .refine(isRealCalendarDate, 'startDate must be a valid YYYY-MM-DD date')
      .optional(),
    endDate: z
      .string()
      .trim()
      .refine(isRealCalendarDate, 'endDate must be a valid YYYY-MM-DD date')
      .optional(),
    sortBy: z.enum(['date', 'amount']).default('date'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'endDate must be on or after startDate',
      });
    }
  });

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type TransactionQueryInput = z.infer<typeof transactionQuerySchema>;
