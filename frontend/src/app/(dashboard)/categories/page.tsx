"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Plus, Trash2, Tag, ArrowUpCircle, ArrowDownCircle, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCategory } from "@/contexts/category-context";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export default function CategoriesPage() {
  const { categories, addCategory, editCategory, removeCategory } = useCategory();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryType, setNewCategoryType] = useState<'income' | 'expense'>('expense');

  const resetForm = () => {
    setNewCategoryName("");
    setNewCategoryType('expense');
    setEditingId(null);
  };

  const handleEdit = (category: any) => {
    setEditingId(category.id);
    setNewCategoryName(category.name);
    setNewCategoryType(category.type);
    setIsDialogOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    if (editingId) {
        editCategory(editingId, newCategoryName, newCategoryType);
    } else {
        addCategory(newCategoryName, newCategoryType);
    }
    
    resetForm();
    setIsDialogOpen(false);
  };

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/">
                <ArrowLeft className="h-5 w-5" />
                </Link>
            </Button>
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Categorias</h1>
                <p className="text-muted-foreground">Organize suas movimentações financeiras.</p>
            </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Plus className="mr-2 h-4 w-4" /> Nova Categoria
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingId ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
                    <DialogDescription>
                        {editingId ? 'Altere os dados da categoria.' : 'Crie uma nova categoria para organizar suas finanças.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveCategory} className="space-y-4 py-4">
                     {/* Type Selection */}
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Tipo</Label>
                        <div className="col-span-3 flex gap-2">
                            <Button 
                                type="button"
                                variant={newCategoryType === 'income' ? 'default' : 'outline'} 
                                onClick={() => !editingId && setNewCategoryType('income')}
                                disabled={!!editingId}
                                className={cn(
                                    newCategoryType === 'income' ? 'bg-primary hover:bg-primary/90 text-primary-foreground' : '',
                                    editingId && "opacity-100 cursor-default" // Keep it looking active/solid but not clickable
                                )}
                            >
                                <ArrowUpCircle className="mr-2 h-4 w-4" />
                                Receita
                            </Button>
                            <Button 
                                type="button"
                                variant={newCategoryType === 'expense' ? 'default' : 'outline'} 
                                onClick={() => !editingId && setNewCategoryType('expense')}
                                disabled={!!editingId}
                                className={cn(
                                    newCategoryType === 'expense' ? 'bg-rose-600 hover:bg-rose-700 text-white' : '',
                                    editingId && "opacity-100 cursor-default"
                                )}
                            >
                                <ArrowDownCircle className="mr-2 h-4 w-4" />
                                Despesa
                            </Button>
                        </div>
                    </div>

                    {/* Name Input */}
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Nome</Label>
                        <Input 
                            id="name" 
                            placeholder="Ex: Viagem, Freelance..." 
                            className="col-span-3"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            required
                        />
                    </div>

                    <DialogFooter>
                        <Button type="submit">Salvar Categoria</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Receitas */}
        <Card className="border-emerald-100 shadow-sm">
            <CardHeader className="bg-emerald-50/50 border-b border-emerald-100 rounded-t-xl">
                <CardTitle className="flex items-center gap-2 text-emerald-700">
                    <ArrowUpCircle className="h-5 w-5" />
                    Categorias de Receita
                </CardTitle>
                <CardDescription>
                    Ex: Salário, Investimentos, Vendas.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                    {incomeCategories.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Nenhuma categoria cadastrada.</p>}
                    {incomeCategories.map(cat => (
                        <div key={cat.id} className="flex items-center justify-between p-3 bg-white border rounded-lg hover:shadow-sm transition-shadow group">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-100 rounded-full text-emerald-600">
                                    <Tag className="h-4 w-4" />
                                </div>
                                <span className="font-medium text-sm">{cat.name}</span>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => handleEdit(cat)}
                                    className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                >
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => removeCategory(cat.id)}
                                    className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>

        {/* Despesas */}
        <Card className="border-rose-100 shadow-sm">
            <CardHeader className="bg-rose-50/50 border-b border-rose-100 rounded-t-xl">
                <CardTitle className="flex items-center gap-2 text-rose-700">
                    <ArrowDownCircle className="h-5 w-5" />
                    Categorias de Despesa
                </CardTitle>
                <CardDescription>
                    Ex: Casa, Alimentação, Lazer.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                    {expenseCategories.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Nenhuma categoria cadastrada.</p>}
                    {expenseCategories.map(cat => (
                        <div key={cat.id} className="flex items-center justify-between p-3 bg-white border rounded-lg hover:shadow-sm transition-shadow group">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-rose-100 rounded-full text-rose-600">
                                    <Tag className="h-4 w-4" />
                                </div>
                                <span className="font-medium text-sm">{cat.name}</span>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => handleEdit(cat)}
                                    className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                >
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    onClick={() => removeCategory(cat.id)}
                                    className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
