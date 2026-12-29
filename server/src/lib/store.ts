import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JsonStore } from './jsonStore.js';
import type { Budget, Transaction } from '../types/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.resolve(__dirname, '../../data');
export const TRANSACTIONS_FILE = path.join(DATA_DIR, 'transactions.json');
export const BUDGETS_FILE = path.join(DATA_DIR, 'budgets.json');

export const transactionsStore = new JsonStore<Transaction>(TRANSACTIONS_FILE);
export const budgetsStore = new JsonStore<Budget>(BUDGETS_FILE);

function createSampleTransactions(): Transaction[] {
  const now = new Date().toISOString();

  const entries: Array<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>> = [
    // December 2026 (10 transactions — current active month)
    {
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 85000,
      category: 'Salary',
      date: '2026-12-01',
      notes: 'NEFT credit from employer',
    },
    {
      type: 'expense',
      title: 'Apartment Rent (Bengaluru)',
      amount: 24000,
      category: 'Housing',
      date: '2026-12-02',
      notes: '2BHK Indiranagar monthly rent via UPI',
    },
    {
      type: 'expense',
      title: 'BESCOM Electricity & JioFiber',
      amount: 3450,
      category: 'Utilities',
      date: '2026-12-04',
      notes: 'Monthly power bill and 150 Mbps broadband',
    },
    {
      type: 'expense',
      title: 'DMart Monthly Groceries',
      amount: 6850,
      category: 'Food',
      date: '2026-12-05',
      notes: 'Staples, dairy, fruits, and pantry supplies',
    },
    {
      type: 'expense',
      title: 'HP Petrol & Namma Metro Top-up',
      amount: 3200,
      category: 'Transport',
      date: '2026-12-09',
      notes: 'Fuel refill and metro smart card recharge',
    },
    {
      type: 'income',
      title: 'UI Consulting Freelance Payout',
      amount: 18500,
      category: 'Freelance',
      date: '2026-12-12',
      notes: 'Design system review for Pune startup',
    },
    {
      type: 'expense',
      title: 'Swiggy & Zomato Orders',
      amount: 6900,
      category: 'Food',
      date: '2026-12-14',
      notes: 'Weekday lunches and weekend snacks',
    },
    {
      type: 'expense',
      title: 'Apollo Pharmacy & Lab Test',
      amount: 2850,
      category: 'Healthcare',
      date: '2026-12-17',
      notes: 'Routine blood panel and prescriptions',
    },
    {
      type: 'expense',
      title: 'Myntra & Amazon Shopping',
      amount: 12250,
      category: 'Shopping',
      date: '2026-12-20',
      notes: 'Winter jacket and USB-C hub accessories',
    },
    {
      type: 'expense',
      title: 'BookMyShow & OTT Subscriptions',
      amount: 2150,
      category: 'Entertainment',
      date: '2026-12-23',
      notes: 'Movie tickets, Netflix, and Hotstar renewal',
    },

    // November 2026 (3 transactions)
    {
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 85000,
      category: 'Salary',
      date: '2026-11-01',
      notes: 'NEFT credit from employer',
    },
    {
      type: 'expense',
      title: 'Apartment Rent (Bengaluru)',
      amount: 24000,
      category: 'Housing',
      date: '2026-11-03',
      notes: 'Monthly rent transfer',
    },
    {
      type: 'expense',
      title: 'Diwali Gifts & Festive Wear',
      amount: 16500,
      category: 'Shopping',
      date: '2026-11-10',
      notes: 'Fabindia kurta sets and dry-fruit hampers',
    },

    // October 2026 (3 transactions)
    {
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 82000,
      category: 'Salary',
      date: '2026-10-01',
      notes: 'NEFT credit from employer',
    },
    {
      type: 'expense',
      title: 'Apartment Rent (Bengaluru)',
      amount: 24000,
      category: 'Housing',
      date: '2026-10-04',
      notes: 'Monthly rent transfer',
    },
    {
      type: 'expense',
      title: 'IndiGo Return Flight (Hyderabad)',
      amount: 6800,
      category: 'Transport',
      date: '2026-10-15',
      notes: 'Weekend family visit',
    },

    // September 2026 (3 transactions)
    {
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 82000,
      category: 'Salary',
      date: '2026-09-01',
      notes: 'NEFT credit from employer',
    },
    {
      type: 'income',
      title: 'Mutual Fund Dividend Payout',
      amount: 4200,
      category: 'Investment',
      date: '2026-09-12',
      notes: 'Quarterly equity fund distribution',
    },
    {
      type: 'expense',
      title: 'BigBasket Groceries & Dining',
      amount: 11800,
      category: 'Food',
      date: '2026-09-18',
      notes: 'Monthly groceries and Udupi family dinner',
    },

    // August 2026 (3 transactions)
    {
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 82000,
      category: 'Salary',
      date: '2026-08-01',
      notes: 'NEFT credit from employer',
    },
    {
      type: 'expense',
      title: 'Apartment Rent (Bengaluru)',
      amount: 24000,
      category: 'Housing',
      date: '2026-08-03',
      notes: 'Monthly rent transfer',
    },
    {
      type: 'expense',
      title: 'Udemy System Design Course',
      amount: 2499,
      category: 'Education',
      date: '2026-08-19',
      notes: 'Annual upskilling bundle',
    },

    // July 2026 (3 transactions)
    {
      type: 'income',
      title: 'Monthly Tech Salary',
      amount: 80000,
      category: 'Salary',
      date: '2026-07-01',
      notes: 'NEFT credit from employer',
    },
    {
      type: 'expense',
      title: 'Apartment Rent (Bengaluru)',
      amount: 24000,
      category: 'Housing',
      date: '2026-07-04',
      notes: 'Monthly rent transfer',
    },
    {
      type: 'expense',
      title: 'Electricity, LPG & Mobile Postpaid',
      amount: 3850,
      category: 'Utilities',
      date: '2026-07-16',
      notes: 'Indane cylinder refill, BESCOM, and Airtel bill',
    },
  ];

  return entries.map((entry) => ({
    ...entry,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  }));
}

function createSampleBudgets(): Budget[] {
  const now = new Date().toISOString();
  const entries: Array<Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>> = [
    { month: '2026-12', category: 'Food', limit: 12000 },          // Spent 13,750 -> exceeded (114.6%)
    { month: '2026-12', category: 'Shopping', limit: 10000 },      // Spent 12,250 -> exceeded (122.5%)
    { month: '2026-12', category: 'Transport', limit: 3500 },      // Spent 3,200  -> warning (91.4%)
    { month: '2026-12', category: 'Utilities', limit: 5000 },      // Spent 3,450  -> safe (69.0%)
    { month: '2026-12', category: 'Healthcare', limit: 5000 },     // Spent 2,850  -> safe (57.0%)
    { month: '2026-12', category: 'Entertainment', limit: 4000 },  // Spent 2,150  -> safe (53.8%)
  ];

  return entries.map((entry) => ({
    ...entry,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  }));
}

export async function initializeDataStores(): Promise<{
  transactionsSeeded: boolean;
  budgetsSeeded: boolean;
}> {
  const transactionsSeeded = await transactionsStore.init(createSampleTransactions);
  const budgetsSeeded = await budgetsStore.init(createSampleBudgets);
  return { transactionsSeeded, budgetsSeeded };
}
