export type Transaction = {
  id: string;
  type: 'income' | 'expense';
  title: string;
  amount: number;
  currency: 'USD' | 'EUR' | 'LBP';
  category: string;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
};

