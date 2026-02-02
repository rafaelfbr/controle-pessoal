"use client"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Search, Filter, Calendar, ChevronLeft, ChevronRight, ArrowUpCircle, ArrowDownCircle, Pencil, Trash2, Repeat } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useFiscalYear } from "@/contexts/fiscal-year-context";
import { useCategory } from "@/contexts/category-context";
import { useTransaction } from "@/contexts/transaction-context";

const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export default function TransactionsPage() {
  const { years } = useFiscalYear();
  const { getCategoriesByType, categories: allCategories } = useCategory();
  const { transactions, addTransaction, editTransaction, removeTransaction } = useTransaction();
  
  const [date, setDate] = useState<Date>(new Date());
  const [isOpen, setIsOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("expense");
  const [isRecurrent, setIsRecurrent] = useState(false);
  const [recurrentMonth, setRecurrentMonth] = useState<string>("");
  const [recurrentYear, setRecurrentYear] = useState<string>("");

  const currentYear = date.getFullYear();
  const currentMonthIndex = date.getMonth();

  const handleMonthSelect = (monthIndex: number) => {
    const newDate = new Date(date);
    newDate.setMonth(monthIndex);
    setDate(newDate);
    setIsOpen(false);
  };

  const nextYear = () => {
    const newDate = new Date(date);
    newDate.setFullYear(currentYear + 1);
    setDate(newDate);
  }

  const prevYear = () => {
    const newDate = new Date(date);
    newDate.setFullYear(currentYear - 1);
    setDate(newDate);
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta movimentação?")) {
      removeTransaction(id);
    }
  };

  const handleEdit = (transaction: any) => {
    setEditingId(transaction.id);
    setDescription(transaction.description);
    setAmount(Math.abs(transaction.amount).toString());
    setCategory(transaction.categoryId); 
    setType(transaction.amount >= 0 ? 'income' : 'expense');
    setIsRecurrent(false); 
    setRecurrentMonth("");
    setRecurrentYear("");
    setIsDialogOpen(true);
  };

  // ...

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !category) return; 
    
    const finalAmount = parseFloat(amount.toString().replace("R$", "").replace(".", "").replace(",", ".").trim());
    const transactionDate = new Date(date); 
    const dateStr = transactionDate.toISOString().split('T')[0];

    // Find category name for completeness (though DB only needs ID)
    const selectedCategory = allCategories.find(c => c.id === category);
    const categoryName = selectedCategory ? selectedCategory.name : "";

    if (editingId) {
        await editTransaction(editingId, {
            description,
            amount: type === 'expense' ? -Math.abs(finalAmount) : Math.abs(finalAmount),
            categoryId: category,
            category: categoryName, // Update name too if needed for optimistic UI (though we refetch)
            type: type as 'income' | 'expense',
            date: dateStr, 
            status: "Confirmado",
            isRecurrent: isRecurrent 
        });
    } else {
        const dayInput = transactionDate.getDate();
        const monthInput = transactionDate.getMonth();
        const yearInput = transactionDate.getFullYear();

        await addTransaction({
            description,
            amount: type === 'expense' ? -Math.abs(finalAmount) : Math.abs(finalAmount),
            categoryId: category,
            category: categoryName,
            type: type as 'income' | 'expense',
            date: transactionDate.toISOString().split('T')[0],
            status: "Confirmado",
            isRecurrent: isRecurrent
        });

        if (isRecurrent && recurrentMonth && recurrentYear) {
            const endMonthIndex = parseInt(recurrentMonth);
            const endYear = parseInt(recurrentYear);
            
            let targetMonth = monthInput;
            let targetYear = yearInput;
            let safetyCounter = 0;

            const recurrencePromises = [];
            while (safetyCounter < 60) {
                targetMonth++;
                if (targetMonth > 11) {
                    targetMonth = 0;
                    targetYear++;
                }

                if (targetYear > endYear || (targetYear === endYear && targetMonth > endMonthIndex)) {
                    break;
                }
                
                const recurringDate = new Date(targetYear, targetMonth, dayInput);
                const recDateStr = recurringDate.toISOString().split('T')[0]; 

                recurrencePromises.push(addTransaction({
                    description: description,
                    amount: type === 'expense' ? -Math.abs(finalAmount) : Math.abs(finalAmount),
                    type: type as 'income' | 'expense',
                    categoryId: category,
                    category: categoryName,
                    date: recDateStr,
                    status: "Agendado",
                    isRecurrent: true
                }));

                safetyCounter++;
            }
            await Promise.all(recurrencePromises);
        }
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setDescription("");
    setAmount("");
    setCategory("");
    setType("expense");
    setIsRecurrent(false);
    setRecurrentMonth("");
    setRecurrentYear("");
    setEditingId(null);
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto space-y-8">
      {/* Header logic remains same */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="icon" asChild>
             <Link href="/">
               <ArrowLeft className="h-5 w-5" />
             </Link>
           </Button>
           <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Movimentações</h1>
            <p className="text-muted-foreground">Gerencie suas receitas e despesas.</p>
           </div>
        </div>
        <div className="flex gap-2">
          {/* Month Selector Popover */}
          <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="bg-white border shadow-sm min-w-[180px] justify-between group decoration-emerald-500">
                    <span className="flex items-center">
                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        {months[currentMonthIndex]} {currentYear}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3 bg-white border-slate-100 shadow-xl" align="end">
                <div className="flex items-center justify-between mb-4 px-1">
                    <Button variant="ghost" size="icon" onClick={prevYear} className="h-7 w-7">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-semibold text-sm">{currentYear}</span>
                     <Button variant="ghost" size="icon" onClick={nextYear} className="h-7 w-7">
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {months.map((month, index) => (
                        <Button 
                            key={month} 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleMonthSelect(index)}
                            className={cn(
                                "h-8 text-xs font-normal",
                                index === currentMonthIndex && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground font-medium"
                            )}
                        >
                            {month.slice(0, 3)}
                        </Button>
                    ))}
                </div>
            </PopoverContent>
          </Popover>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Plus className="mr-2 h-4 w-4" /> Nova Movimentação
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Editar Movimentação' : 'Nova Movimentação'}</DialogTitle>
                <DialogDescription>
                  {editingId ? 'Altere os dados da movimentação.' : 'Adicione uma nova receita ou despesa.'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddTransaction} className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="type" className="text-right">
                    Tipo
                  </Label>
                  <div className="col-span-3 flex gap-2">
                    {(!editingId || type === 'income') && (
                        <Button 
                        type="button"
                        variant={type === 'income' ? 'default' : 'outline'} 
                        onClick={() => !editingId && setType('income')}
                        disabled={!!editingId}
                        className={cn(
                            type === 'income' ? 'bg-primary hover:bg-primary/90 text-primary-foreground' : '',
                            editingId && "opacity-100 cursor-default" // Keep it looking active/solid but not clickable
                        )}
                        >
                        <ArrowUpCircle className="mr-2 h-4 w-4" />
                        Receita
                        </Button>
                    )}
                    {(!editingId || type === 'expense') && (
                        <Button 
                        type="button"
                        variant={type === 'expense' ? 'default' : 'outline'} 
                        onClick={() => !editingId && setType('expense')}
                        disabled={!!editingId}
                        className={cn(
                            type === 'expense' ? 'bg-rose-600 hover:bg-rose-700' : '',
                            editingId && "opacity-100 cursor-default"
                        )}
                        >
                        <ArrowDownCircle className="mr-2 h-4 w-4" />
                        Despesa
                        </Button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">
                    Descrição
                  </Label>
                  <Input
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="amount" className="text-right">
                    Valor
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="col-span-3"
                    placeholder="0,00"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">
                    Categoria
                  </Label>
                  <div className="col-span-3">
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Categorias de {type === 'income' ? 'Receita' : 'Despesa'}</SelectLabel>
                          {getCategoriesByType(type as 'income' | 'expense').map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Recorrente Checkbox */}
                 <div className="grid grid-cols-4 items-center gap-4">
                  <div className="col-start-2 col-span-3 flex items-center space-x-2">
                    <Checkbox id="recurrent" checked={isRecurrent} onCheckedChange={(checked) => setIsRecurrent(checked as boolean)} />
                    <Label htmlFor="recurrent" className="font-normal cursor-pointer">
                      Esta movimentação é recorrente?
                    </Label>
                  </div>
                </div>

                {/* Prazo Recorrência (Only if Recurrent) */}
                {isRecurrent && (
                    <div className="grid grid-cols-4 items-center gap-4 animate-in slide-in-from-top-2">
                    <Label htmlFor="recurrenceEnd" className="text-right">
                        Até
                    </Label>
                    <div className="col-span-3 grid grid-cols-2 gap-2">
                        <Select value={recurrentMonth} onValueChange={setRecurrentMonth}>
                            <SelectTrigger>
                                <SelectValue placeholder="Mês" />
                            </SelectTrigger>
                            <SelectContent>
                                {months.map((month, index) => (
                                    <SelectItem key={month} value={index.toString()}>{month}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={recurrentYear} onValueChange={setRecurrentYear}>
                            <SelectTrigger>
                                <SelectValue placeholder="Ano" />
                            </SelectTrigger>
                            <SelectContent>
                                {years.sort((a,b) => a.year - b.year).map((yearCtx) => (
                                    <SelectItem key={yearCtx.year} value={yearCtx.year.toString()}>
                                        {yearCtx.year}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    </div>
                )}
                
                <DialogFooter>
                  <Button type="submit">Salvar</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

        </div>
      </header>

      {/* Filtros e Busca */}
      <div className="flex items-center gap-2 bg-card p-4 rounded-lg border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar transações..." className="pl-9 bg-background border-none focus-visible:ring-0" />
        </div>
      </div>

      <div className="rounded-md border bg-card shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[100px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                        {transaction.description.replace(" (Recorrente)", "")} 
                        {/* Remove legacy text if present for display */}
                        {(transaction.isRecurrent || transaction.description.includes("(Recorrente)")) && (
                            <div className="group relative">
                                <Repeat className="h-3.5 w-3.5 text-primary" />
                                <span className="sr-only">Recorrente</span>
                            </div>
                        )}
                    </div>
                </TableCell>
                <TableCell>{transaction.category}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    transaction.type === 'income' 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-rose-100 text-rose-700'
                  }`}>
                    {transaction.type === 'income' ? 'Receita' : 'Despesa'}
                  </span>
                </TableCell>
                <TableCell>{new Date(transaction.date + "T00:00:00").toLocaleDateString("pt-BR")}</TableCell>
                <TableCell>
                   <Badge variant={transaction.status === 'Concluído' ? 'default' : 'outline'} className="text-xs">
                     {transaction.status}
                   </Badge>
                </TableCell>
                <TableCell className={`text-right font-medium ${transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {transaction.amount < 0 ? '-' : '+'} R$ {Math.abs(transaction.amount).toFixed(2).replace('.', ',')}
                </TableCell>
                <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(transaction)}>
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(transaction.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
