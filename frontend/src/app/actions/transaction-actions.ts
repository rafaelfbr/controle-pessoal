"use server";

import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";


export async function getTransactions() {
  const { userId } = await auth();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from('transactions')
    .select('*, categories(name)')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error) throw error;
  return data;
}

export async function addTransaction(transaction: any) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from('transactions')
    .insert({ ...transaction, user_id: userId });

  if (error) throw error;
  revalidatePath('/');
  revalidatePath('/reports');
}

export async function deleteTransaction(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
  revalidatePath('/');
  revalidatePath('/reports');
}

export async function updateTransaction(id: string, updates: any) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  
  
  const { error } = await supabaseAdmin
    .from('transactions')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
  revalidatePath('/');
  revalidatePath('/reports');
}
