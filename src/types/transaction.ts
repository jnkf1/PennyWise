export type Transaction = {
  id: string;
  type: 'income' | 'expense' | 'savings';
  title: string;
  amount: number;
  currency: 'USD' | 'EUR' | 'LBP';
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
};

