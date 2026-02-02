"use client"

import { useTransaction } from "@/contexts/transaction-context";
import { useFiscalYear } from "@/contexts/fiscal-year-context";
import { useCategory } from "@/contexts/category-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, ComposedChart, Line } from "recharts";
import { DollarSign, TrendingUp, TrendingDown, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";

const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const COLORS = ['#10B981', '#F43F5E', '#F59E0B', '#3B82F6', '#8B5CF6'];

export default function ReportsPage() {
    const { transactions } = useTransaction();
    const { years } = useFiscalYear();
    const { categories } = useCategory();
    
    const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
    const [selectedMonth, setSelectedMonth] = useState<string>("all");
    const [selectedType, setSelectedType] = useState<string>("all");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");

    // Filter available categories based on selected Type
    const availableCategories = useMemo(() => {
        if (selectedType === 'all') return categories;
        return categories.filter(c => c.type === selectedType);
    }, [categories, selectedType]);

    // Update selectedCategory if it doesn't match the new available list (optional, but good UX)
    // Actually, let's just keep it simple. If type changes, maybe we should reset category?
    // Let's reset category when type changes (in the Select onValueChange handler ideally, but here via effect or just manual logic).
    // For now, let's manual reset in the UI handler.

    // Filter Transactions (Main filter for KPIs and Pie)
    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const tDate = new Date(t.date);
            const yearMatch = tDate.getFullYear().toString() === selectedYear;
            const monthMatch = selectedMonth === "all" || tDate.getMonth().toString() === selectedMonth;
            const typeMatch = selectedType === "all" || t.type === selectedType;
            const catMatch = selectedCategory === "all" || t.category === selectedCategory;
            return yearMatch && monthMatch && typeMatch && catMatch;
        });
    }, [transactions, selectedYear, selectedMonth, selectedType, selectedCategory]);

    // KPIs
    const totalIncome = filteredTransactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalExpense = filteredTransactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + Math.abs(t.amount), 0);

    const balance = totalIncome - totalExpense;

    // Monthly Data (Bar Chart) - Respects Year and Type, Ignores Month (to show full year context)
    const monthlyData = useMemo(() => {
        const data = Array(12).fill(0).map((_, i) => ({
            name: months[i].substring(0, 3), // Jan, Fev...
            receitas: 0,
            despesas: 0,
            saldoAcumulado: 0
        }));

        transactions
            .filter(t => {
                const yearMatch = new Date(t.date).getFullYear().toString() === selectedYear;
                const typeMatch = selectedType === "all" || t.type === selectedType;
                return yearMatch && typeMatch;
            })
            .forEach(t => {
                const m = new Date(t.date).getMonth();
                if (t.type === 'income') {
                    data[m].receitas += t.amount;
                } else {
                    data[m].despesas += Math.abs(t.amount);
                }
            });

        // Calculate Accumulated Balance
        let accumulated = 0;
        data.forEach(month => {
            accumulated += (month.receitas - month.despesas);
            month.saldoAcumulado = accumulated;
        });

        return data;
    }, [transactions, selectedYear, selectedType]);

    // Category Data (Pie Chart) - Uses full filters
    const categoryData = useMemo(() => {
        const catMap: Record<string, number> = {};
        
        filteredTransactions.forEach(t => {
             // Show all types in Pie Chart if "All" is selected? Or just Expenses?
             // If User selects "Income", show Income Categories.
             // If User selects "All", usually showing Expenses is more useful for "Where money goes".
             // But let's show both mixed? Or just Expenses by default?
             // Since we have a Type Filter now, we should show whatever is selected.
             // If "All", maybe we default to Expenses OR show both positive/negative Abs.
             // Let's show absolute values of whatever matches.
             
             // If selectedType is 'all' -> Show Expenses only (Standard behavior)? 
             // Or show everything? If I include Income categories (e.g. Salary), it might dwarf expenses.
             // Let's stick to: If specific type selected -> Show that type. If ALL -> Show Expenses Only (most common case).
             
             const shouldInclude = selectedType !== 'all' ? true : t.type === 'expense';
             
             if (shouldInclude) {
                const amount = Math.abs(t.amount);
                catMap[t.category] = (catMap[t.category] || 0) + amount;
             }
        });

        return Object.entries(catMap)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value); 
    }, [filteredTransactions, selectedType]);

    return (
        <div className="min-h-screen p-8 max-w-7xl mx-auto space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href="/">
                        <ArrowLeft className="h-5 w-5" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">Relatórios</h1>
                        <p className="text-muted-foreground">Analise a saúde das suas finanças.</p>
                    </div>
                </div>
                
                <div className="flex gap-2">
                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                        <SelectTrigger className="w-[120px] bg-white">
                            <SelectValue placeholder="Ano" />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map(y => (
                                <SelectItem key={y.year} value={y.year.toString()}>{y.year}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                        <SelectTrigger className="w-[180px] bg-white">
                            <SelectValue placeholder="Mês" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos os Meses</SelectItem>
                            {months.map((m, i) => (
                                <SelectItem key={i} value={i.toString()}>{m}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={selectedType} onValueChange={(val) => {
                        setSelectedType(val);
                        setSelectedCategory("all"); // Reset category when type changes
                    }}>
                        <SelectTrigger className="w-[200px] bg-white">
                            <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Receitas e Despesas</SelectItem>
                            <SelectItem value="income">Apenas Receitas</SelectItem>
                            <SelectItem value="expense">Apenas Despesas</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="w-[200px] bg-white">
                            <SelectValue placeholder="Categoria" />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="all">Todas as Categorias</SelectItem>
                             {availableCategories.map(cat => (
                                 <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                             ))}
                        </SelectContent>
                    </Select>
                </div>
            </header>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">{formatCurrency(totalIncome)}</div>
                        <p className="text-xs text-muted-foreground">no período selecionado</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Despesa Total</CardTitle>
                        <TrendingDown className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-rose-600">{formatCurrency(totalExpense)}</div>
                        <p className="text-xs text-muted-foreground">no período selecionado</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-l-4 border-l-primary/50">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Saldo</CardTitle>
                        <DollarSign className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${balance >= 0 ? 'text-primary' : 'text-rose-600'}`}>
                            {formatCurrency(balance)}
                        </div>
                        <p className="text-xs text-muted-foreground">Resultado líquido</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Bar Chart */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>Fluxo de Caixa ({selectedYear})</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={monthlyData}>
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis 
                                    fontSize={12} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tickFormatter={(value) => {
                                        if (value >= 1000) return `R$${(value / 1000).toFixed(1)}k`;
                                        return `R$${value}`;
                                    }} 
                                />
                                <Tooltip 
                                    formatter={(value: number) => [formatCurrency(value), 'Valor']}
                                    cursor={{fill: 'transparent'}}
                                />
                                <Legend />
                                {(selectedType === 'all' || selectedType === 'income') && (
                                    <Bar dataKey="receitas" name="Receitas" fill="#10B981" radius={[4, 4, 0, 0]} />
                                )}
                                {(selectedType === 'all' || selectedType === 'expense') && (
                                    <Bar dataKey="despesas" name="Despesas" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                                )}
                                <Line 
                                    type="monotone" 
                                    dataKey="saldoAcumulado" 
                                    name="Saldo Acumulado" 
                                    stroke="#3B82F6" 
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: "#3B82F6", strokeWidth: 2, stroke: "#fff" }}
                                    activeDot={{ r: 6 }}
                                />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Pie Chart */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle>
                            {selectedType === 'income' ? 'Fontes de Receita' : 
                             selectedType === 'expense' ? 'Despesas por Categoria' : 
                             'Despesas por Categoria (Visão Geral)'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                         {categoryData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                         ) : (
                             <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
                                 Sem dados para exibir.
                             </div>
                         )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
