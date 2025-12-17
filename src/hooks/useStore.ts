import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { CustomerWithBalance, Transaction } from '@/types';

interface Customer {
  id: string;
  name: string;
  user_id: string;
  created_at: string;
}

interface DbTransaction {
  id: string;
  customer_id: string;
  user_id: string;
  type: string;
  amount: number;
  description: string | null;
  created_at: string;
}

export function useStore() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<DbTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    } else {
      setCustomers([]);
      setTransactions([]);
      setLoading(false);
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    // Always filter by user_id to show only own customers
    const [customersRes, transactionsRes] = await Promise.all([
      supabase.from('customers').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    ]);

    if (customersRes.data) setCustomers(customersRes.data);
    if (transactionsRes.data) setTransactions(transactionsRes.data);
    
    setLoading(false);
  };

  const addCustomer = async (name: string) => {
    if (!user) return null;

    const { data, error } = await supabase
      .from('customers')
      .insert({ name, user_id: user.id })
      .select()
      .single();

    if (data && !error) {
      setCustomers(prev => [data, ...prev]);
      return data;
    }
    return null;
  };

  const deleteCustomer = async (id: string) => {
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (!error) {
      setCustomers(prev => prev.filter(c => c.id !== id));
      setTransactions(prev => prev.filter(t => t.customer_id !== id));
    }
  };

  const addTransaction = async (customerId: string, type: 'debt' | 'payment', amount: number, description: string) => {
    if (!user) return null;

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        customer_id: customerId,
        user_id: user.id,
        type,
        amount,
        description,
      })
      .select()
      .single();

    if (data && !error) {
      setTransactions(prev => [data, ...prev]);
      return data;
    }
    return null;
  };

  const getCustomerBalance = (customerId: string): number => {
    return transactions
      .filter(t => t.customer_id === customerId)
      .reduce((acc, t) => {
        return t.type === 'debt' ? acc + Number(t.amount) : acc - Number(t.amount);
      }, 0);
  };

  const getCustomerTransactions = (customerId: string): Transaction[] => {
    return transactions
      .filter(t => t.customer_id === customerId)
      .map(t => ({
        id: t.id,
        customerId: t.customer_id,
        type: t.type as 'debt' | 'payment',
        amount: Number(t.amount),
        description: t.description || '',
        createdAt: new Date(t.created_at),
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  };

  const getLastPaymentDate = (customerId: string): Date | null => {
    const payments = transactions
      .filter(t => t.customer_id === customerId && t.type === 'payment')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return payments.length > 0 ? new Date(payments[0].created_at) : null;
  };

  const customersWithBalance: CustomerWithBalance[] = customers.map(customer => {
    const customerTransactions = transactions.filter(t => t.customer_id === customer.id);
    const balance = customerTransactions.reduce((acc, t) => {
      return t.type === 'debt' ? acc + Number(t.amount) : acc - Number(t.amount);
    }, 0);
    const lastTransaction = customerTransactions.length > 0
      ? new Date(Math.max(...customerTransactions.map(t => new Date(t.created_at).getTime())))
      : undefined;
    
    return {
      id: customer.id,
      name: customer.name,
      createdAt: new Date(customer.created_at),
      balance,
      lastTransaction,
    };
  });

  const totalDebt = customersWithBalance.reduce((acc, c) => acc + Math.max(0, c.balance), 0);
  const totalCustomers = customers.length;
  const customersWithDebt = customersWithBalance.filter(c => c.balance > 0).length;

  return {
    customers: customersWithBalance,
    transactions,
    totalDebt,
    totalCustomers,
    customersWithDebt,
    addCustomer,
    deleteCustomer,
    addTransaction,
    getCustomerBalance,
    getCustomerTransactions,
    getLastPaymentDate,
    loading,
    refetch: fetchData,
  };
}
