import type { Transaction } from '../types/transaction';

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    title: 'Salary',
    amount: 800,
    currency: 'USD',
    category: 'Salary',
    date: '2026-11-22',
    createdAt: '2026-11-22T09:00:00.000Z',
    updatedAt: '2026-11-22T09:00:00.000Z',
  },
];