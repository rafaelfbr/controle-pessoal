"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCategories, addCategory as addCategoryAction, updateCategory as updateCategoryAction, deleteCategory as deleteCategoryAction } from "@/app/actions/category-actions";
import { useUser } from "@clerk/nextjs";

export interface Category {
  id: string; // Changed from number to string (UUID)
  name: string;
  type: 'income' | 'expense';
}

interface CategoryContextType {
  categories: Category[];
  addCategory: (name: string, type: 'income' | 'expense') => Promise<void>;
  editCategory: (id: string, name: string, type: 'income' | 'expense') => Promise<void>;
  removeCategory: (id: string) => Promise<void>;
  getCategoriesByType: (type: 'income' | 'expense') => Category[];
  isLoading: boolean;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export function CategoryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCategories = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
        const data = await getCategories();
        setCategories(data as Category[]);
    } catch (error) {
        console.error("Failed to fetch categories", error);
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
        fetchCategories();
    } else {
        setCategories([]);
        setIsLoading(false);
    }
  }, [user]);

  const addCategory = async (name: string, type: 'income' | 'expense') => {
    // Optimistic update could go here, but for now let's wait for revalidation or just refetch
    // actually revalidatePath on server doesn't update client state automatically unless we use router.refresh() or refetch.
    // simpler: await action, then fetchCategories() or manually update local state.
    // Manual update is faster UX.
    try {
        await addCategoryAction(name, type);
        await fetchCategories(); // Sync with server for real ID
    } catch (error) {
        console.error("Failed to add category", error);
    }
  };

  const editCategory = async (id: string, name: string, type: 'income' | 'expense') => {
    try {
        setCategories(prev => prev.map(c => c.id === id ? { ...c, name, type } : c)); // Optimistic
        await updateCategoryAction(id, name, type);
    } catch (error) {
        console.error("Failed to update category", error);
        fetchCategories(); // Revert on error
    }
  };

  const removeCategory = async (id: string) => {
    try {
        setCategories(prev => prev.filter(c => c.id !== id)); // Optimistic
        await deleteCategoryAction(id);
    } catch (error) {
        console.error("Failed to delete category", error);
        fetchCategories(); // Revert on error
    }
  };

  const getCategoriesByType = (type: 'income' | 'expense') => {
    return categories.filter(c => c.type === type);
  };

  return (
    <CategoryContext.Provider value={{ categories, addCategory, editCategory, removeCategory, getCategoriesByType, isLoading }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategory() {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategory must be used within a CategoryProvider');
  }
  return context;
}
