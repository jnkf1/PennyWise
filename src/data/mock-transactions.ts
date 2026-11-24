import type { Transaction } from '../types/transaction';

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    title: 'Salary',
    amount: 800,
    currency: 'USD',
    date: '2026-11-22',
    createdAt: '2026-11-22T09:00:00.000Z',
    updatedAt: '2026-11-22T09:00:00.000Z',
  },
  {
    id: '2',
    type: 'income',
    title: 'Freelance Work',
    amount: 500,
    currency: 'USD',
    date: '2026-11-22',
    createdAt: '2026-11-22T09:00:00.000Z',
    updatedAt: '2026-12-22T09:00:00.000Z',
  },

  {
    id: '3',
    type: 'expense',
    title: 'rent',
    amount: 550,
    currency: 'EUR',
    date: '2026-11-22',
    createdAt: '2026-1-22T07:00:00.000Z',
    updatedAt: '2026-1-22T07:00:00.000Z',
  },

  {
    id: '4',
    type: 'savings',
    title: 'Emergency Fund',
    amount: 200,
    currency: 'USD',
    date: '2026-10-22',
    createdAt: '2026-10-22T09:00:00.000Z',
    updatedAt: '2026-10-22T09:00:00.000Z',
  },
];