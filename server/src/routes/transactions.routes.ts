import { Router } from 'express';
import { serializeTransactionsCsv } from '../lib/csv.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  createTransaction,
  deleteTransaction,
  getTransactionById,
  listTransactions,
  updateTransaction,
} from '../services/transaction.service.js';
import {
  createTransactionSchema,
  type TransactionQueryInput,
  transactionQuerySchema,
  updateTransactionSchema,
} from '../validators/transaction.schema.js';

export const transactionsRouter = Router();

// Register /export before /:id so Express does not treat "export" as a transaction ID.
transactionsRouter.get(
  '/export',
  validateQuery(transactionQuerySchema),
  async (_req, res, next) => {
    try {
      const filters = res.locals.query as TransactionQueryInput;
      const transactions = await listTransactions(filters);
      const csv = serializeTransactionsCsv(transactions);
      const suffix = filters.month ?? 'all';

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="expenseflow-transactions-${suffix}.csv"`
      );
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }
);

transactionsRouter.get(
  '/',
  validateQuery(transactionQuerySchema),
  async (_req, res, next) => {
    try {
      const filters = res.locals.query as TransactionQueryInput;
      const transactions = await listTransactions(filters);
      res.json({ transactions, count: transactions.length });
    } catch (error) {
      next(error);
    }
  }
);

transactionsRouter.get('/:id', async (req, res, next) => {
  try {
    const transaction = await getTransactionById(req.params.id);
    res.json(transaction);
  } catch (error) {
    next(error);
  }
});

transactionsRouter.post(
  '/',
  validateBody(createTransactionSchema),
  async (req, res, next) => {
    try {
      const created = await createTransaction(req.body);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  }
);

transactionsRouter.put(
  '/:id',
  validateBody(updateTransactionSchema),
  async (req, res, next) => {
    try {
      const updated = await updateTransaction(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  }
);

transactionsRouter.delete('/:id', async (req, res, next) => {
  try {
    await deleteTransaction(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
