export interface Customer {
  id: string;
  name: string;
  phone?: string;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  customerId: string;
  type: 'debt' | 'payment';
  amount: number;
  description: string;
  createdAt: Date;
}

export interface CustomerWithBalance extends Customer {
  balance: number;
  lastTransaction?: Date;
}
