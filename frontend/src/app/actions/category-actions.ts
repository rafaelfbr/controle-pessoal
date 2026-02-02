"use server";

import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";


export async function getCategories() {
  const { userId } = await auth();
  if (!userId) return [];

  const { data, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function addCategory(name: string, type: 'income' | 'expense') {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from('categories')
    .insert({ name, type, user_id: userId });

  if (error) throw error;
  revalidatePath('/categories');
  revalidatePath('/'); // Dashboard
}

export async function deleteCategory(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from('categories')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
  revalidatePath('/categories');
}

export async function updateCategory(id: string, name: string, type: 'income' | 'expense') {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { error } = await supabaseAdmin
    .from('categories')
    .update({ name, type })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
  revalidatePath('/categories');
  revalidatePath('/');
}
