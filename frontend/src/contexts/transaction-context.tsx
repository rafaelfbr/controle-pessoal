"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getTransactions, addTransaction as addTransactionAction, deleteTransaction as deleteTransactionAction, updateTransaction as updateTransactionAction } from "@/app/actions/transaction-actions";
import { useUser } from "@clerk/nextjs";

export interface Transaction {
  id: string; // UUID
  description: string;
  categoryId: string; // Category UUID
  category: string; // Category Name
  amount: number;
  type: 'income' | 'expense';
  date: string;
  status: string;
  isRecurrent?: boolean;
}

interface TransactionContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  editTransaction: (id: string, updatedTransaction: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  getTransactionsByMonth: (month: number, year: number) => Transaction[];
  isLoading: boolean;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTransactions = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
        const data = await getTransactions();
        // Map DB result to Interface
        // DB returns: { ..., categories: { name: '...' } }
        const mapped = data?.map((t: any) => ({
            ...t,
            categoryId: t.category_id,
            category: t.categories?.name || 'Sem Categoria', // Handle null category
            // is_recurring db -> isRecurrent interface
            isRecurrent: t.is_recurring,
            status: 'Confirmado' // Default status for now
        })) || [];
        setTransactions(mapped);
    } catch (error) {
        console.error("Failed to fetch transactions", error);
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
        fetchTransactions();
    } else {
        setTransactions([]);
        setIsLoading(false);
    }
  }, [user]);

  const addTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    try {
        // Map back to DB format
        const dbTransaction = {
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            date: transaction.date,
            is_recurring: transaction.isRecurrent,
            category_id: transaction.categoryId
        };
        await addTransactionAction(dbTransaction);
        await fetchTransactions();
    } catch(error) {
         console.error("Failed to add transaction", error);
    }
  };

  const editTransaction = async (id: string, updatedTransaction: Partial<Transaction>) => {
    try {
         const dbUpdates: any = {};
         if (updatedTransaction.description) dbUpdates.description = updatedTransaction.description;
         if (updatedTransaction.amount) dbUpdates.amount = updatedTransaction.amount;
         if (updatedTransaction.type) dbUpdates.type = updatedTransaction.type;
         if (updatedTransaction.date) dbUpdates.date = updatedTransaction.date;
         if (updatedTransaction.isRecurrent !== undefined) dbUpdates.is_recurring = updatedTransaction.isRecurrent;
         if (updatedTransaction.categoryId) dbUpdates.category_id = updatedTransaction.categoryId;

        await updateTransactionAction(id, dbUpdates);
        await fetchTransactions();
    } catch (error) {
        console.error("Failed to edit transaction", error);
    }
  };

  const removeTransaction = async (id: string) => {
    try {
        await deleteTransactionAction(id);
        await fetchTransactions();
    } catch (error) {
        console.error("Failed to delete transaction", error);
    }
  };

  const getTransactionsByMonth = (month: number, year: number) => {
    return transactions.filter(t => {
        const [tYear, tMonth] = t.date.split('-').map(Number);
        return tMonth - 1 === month && tYear === year;
    });
  };

  return (
    <TransactionContext.Provider value={{ transactions, addTransaction, editTransaction, removeTransaction, getTransactionsByMonth, isLoading }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransaction() {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error('useTransaction must be used within a TransactionProvider');
  }
  return context;
}
