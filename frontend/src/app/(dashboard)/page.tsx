"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownRight, Wallet, Calendar, Plus, Upload, MoreHorizontal, Settings, ArrowRight, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine, ComposedChart, Line } from 'recharts';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

import { useTransaction } from "@/contexts/transaction-context";

// Dados mockados para o gráfico anual (Jan - Dez) - Saldo Líquido
const rawData = [
  { name: 'Jan', balance: 4100 },
  { name: 'Fev', balance: 3300 }, // Mês atual
  { name: 'Mar', balance: -500 },
  { name: 'Abr', balance: 4100 },
  { name: 'Mai', balance: 3400 },
  { name: 'Jun', balance: 9500 }, // 13º/Bônus
  { name: 'Jul', balance: 2000 },
  { name: 'Ago', balance: 4300 },
  { name: 'Set', balance: 3700 },
  { name: 'Out', balance: 3000 },
  { name: 'Nov', balance: 4100 },
  { name: 'Dez', balance: 13000 },
];

const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export default function Home() {
  const { transactions } = useTransaction();
  const [date, setDate] = useState<Date>(new Date());
  const [isOpen, setIsOpen] = useState(false);

  const currentYear = date.getFullYear();
  const currentMonthIndex = date.getMonth();

  // 1. Chart Data (Annual Flow)
  const data = useMemo(() => {
    const monthlyStats = Array(12).fill(0).map((_, i) => ({
        name: months[i].substring(0, 3), // Jan, Fev...
        balance: 0,
        accumulatedBalance: 0
    }));

    let accumulated = 0;

    // Iterate through months to calculate monthly balance
    monthlyStats.forEach((monthStat, index) => {
        const monthTransactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getFullYear() === currentYear && tDate.getMonth() === index;
        });

        const mIncome = monthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
        const mExpense = monthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Math.abs(t.amount), 0);
        
        monthStat.balance = mIncome - mExpense;
        accumulated += monthStat.balance;
        monthStat.accumulatedBalance = accumulated;
    });

    return monthlyStats;
  }, [transactions, currentYear]);

  // 2. Dashboard KPIs for Selected Month
  const currentMonthTransactions = useMemo(() => {
      return transactions.filter(t => {
          const tDate = new Date(t.date);
          return tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonthIndex;
      });
  }, [transactions, currentYear, currentMonthIndex]);

  const totalIncome = currentMonthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = currentMonthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Math.abs(t.amount), 0);
  const monthBalance = totalIncome - totalExpense;

  // 3. Projected Balances (Phases)
  // Logic: Sum of all transactions BEFORE specific days? Or balance at that point?
  // Assuming "Saldo Projetado" means: Previous Month Accumulated + Transactions up to that Day.
  // We need Previous Year/Month accumulated global balance for accuracy.
  // For now, let's assume "Saldo do Mês" logic (starting from 0 or just monthly flow).
  // Better: "Saldo Projetado" usually implies "Current Balance + Future Incomes - Future Expenses".
  // Let's implement a simple "Projected for End of Month" vs "Current Status".
  
  // Actually, UI shows "1st Period (< Day 5)", "2nd Period (< Day 20)", "Month End".
  // Let's calculate balance up to Day 5, Up to Day 20, and Total.
  const calculateBalanceUntil = (day: number) => {
      return currentMonthTransactions
        .filter(t => new Date(t.date).getDate() <= day)
        .reduce((acc, t) => acc + t.amount, 0);
  };

  const balanceDay5 = calculateBalanceUntil(5);
  const balanceDay20 = calculateBalanceUntil(20);
  
  // 4. Upcoming Transactions (Next 5 items from today)
  const upcomingTransactions = useMemo(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    
    return transactions
        .filter(t => {
            const tDate = new Date(t.date);
            return tDate >= today && t.status !== 'Concluído'; // Show future/pending
        })
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 5);
  }, [transactions]);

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

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-[1700px] mx-auto">
      
      {/* Top Header - Simplificado (Sem Search/Export) */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
         <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Visão Geral</h1>
            <p className="text-muted-foreground">Resumo financeiro de {months[currentMonthIndex]}</p>
         </div>
         <div className="flex gap-3">
             <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" className="bg-white border-0 shadow-sm min-w-[180px] justify-between group decoration-emerald-500">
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
         </div>
      </div>

      {/* Hero Card - Saldo Final do Mês */}
       <Card className="bg-primary text-primary-foreground border-0 shadow-none relative overflow-hidden">
          {/* Background pattern placeholder */}
          <div className="absolute right-0 top-0 h-full w-1/3 bg-white/5 skew-x-12" />
          
          <CardContent className="p-0 flex flex-col xl:flex-row h-full divide-y xl:divide-y-0 xl:divide-x divide-primary-foreground/10">
              {/* Parte 1: Até dia 05 */}
              <div className="flex-1 p-6 relative z-10 bg-primary-foreground/5 xl:bg-transparent">
                  <div className="space-y-2">
                       <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20">1º Período</Badge>
                          <span className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider">até dia 05</span>
                       </div>
                       <p className="text-primary-foreground/80 font-medium text-sm">Saldo Projetado</p>
                       <div className="flex items-baseline gap-3">
                          <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">R$ {balanceDay5.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                       </div>
                  </div>
              </div>

              {/* Parte 2: Até dia 20 */}
              <div className="flex-1 p-6 relative z-10 bg-primary-foreground/5 xl:bg-transparent">
                   <div className="space-y-2">
                       <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20">2º Período</Badge>
                          <span className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider">até dia 20</span>
                       </div>
                       <p className="text-primary-foreground/80 font-medium text-sm">Saldo Projetado</p>
                       <div className="flex items-baseline gap-3">
                          <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">R$ {balanceDay20.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                       </div>
                  </div>
              </div>

              {/* Parte 3: Final do Mês */}
              <div className="flex-1 p-6 relative z-10">
                   <div className="space-y-2">
                       <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="bg-white text-emerald-600 border-white hover:bg-white/90">Fechamento</Badge>
                          <span className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider">Final do Mês</span>
                       </div>
                       <p className="text-primary-foreground/80 font-medium text-sm">Saldo Projetado</p>
                       <div className="flex items-baseline gap-3">
                          <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">R$ {monthBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h2>
                       </div>
                  </div>
              </div>
          </CardContent>
       </Card>

      {/* Grid de Totais (Receitas vs Despesas) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                  <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Receitas</p>
                      <h3 className="text-2xl font-bold text-emerald-600">R$ {totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
                  </div>
                  <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center">
                      <ArrowUpRight className="h-6 w-6 text-emerald-600" />
                  </div>
              </CardContent>
          </Card>
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex items-center justify-between">
                  <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Despesas</p>
                      <h3 className="text-2xl font-bold text-rose-600">R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
                  </div>
                  <div className="h-12 w-12 bg-rose-100 rounded-full flex items-center justify-center">
                      <ArrowDownRight className="h-6 w-6 text-rose-600" />
                  </div>
              </CardContent>
          </Card>
      </div>

      {/* Cash Flow Section */}
      <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                  <ArrowUpRight className="h-5 w-5 text-emerald-500" />
                  <CardTitle className="text-lg">Fluxo de Caixa ({currentYear})</CardTitle>
              </div>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} barGap={4}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                         <ReferenceLine y={0} stroke="#9ca3af" opacity={0.5} />
                         <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            fontSize={12} 
                            tick={{fill: '#9ca3af'}} 
                            dy={10}
                         />
                         <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{ fill: '#f3f4f6' }}
                            formatter={(value: number | undefined, name: string | undefined) => {
                                const val = value || 0;
                                const n = name || '';
                                if (n === 'accumulatedBalance') return [`R$ ${val.toLocaleString('pt-BR')}`, 'Acumulado'] as [string, string];
                                return [`R$ ${val.toLocaleString('pt-BR')}`, 'Saldo'] as [string, string];
                            }}
                         />
                         <Bar dataKey="balance" name="Saldo" radius={[4, 4, 4, 4]} barSize={20}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.balance >= 0 ? 'var(--primary)' : '#f43f5e'} />
                            ))}
                         </Bar>
                         <Line 
                           type="monotone" 
                           dataKey="accumulatedBalance" 
                           name="accumulatedBalance" 
                           stroke="#0ea5e9" 
                           strokeWidth={2}
                           dot={{ r: 4, fill: "#0ea5e9", strokeWidth: 2, stroke: "#fff" }}
                           activeDot={{ r: 6 }}
                         />
                    </ComposedChart>
                </ResponsiveContainer>
          </CardContent>
          <div className="p-6 pt-0 border-t mt-4">
              {/* Desktop View (Table) - Optimized for 12 months width */}
              <div className="hidden xl:block relative w-full overflow-hidden">
                <table className="w-full text-sm text-left caption-bottom">
                    <thead>
                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground w-[100px]">Indicador</th>
                            {data.map((item) => (
                                <th key={item.name} className="h-10 px-1 text-right align-middle font-medium text-muted-foreground">
                                    {item.name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <td className="p-2 align-middle font-medium">Resultado</td>
                            {data.map((item, index) => (
                                <td key={index} className={cn("p-2 align-middle text-right", item.balance >= 0 ? "text-emerald-600" : "text-red-600")}>
                                    {item.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </td>
                            ))}
                        </tr>
                        <tr className="transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                            <td className="p-2 align-middle font-medium">Acumulado</td>
                            {data.map((item, index) => (
                                <td key={index} className="p-2 align-middle text-right font-medium text-foreground">
                                    {item.accumulatedBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
              </div>

              {/* Mobile/Tablet/Laptop/Desktop Standard View (Vertical List) */}
              <div className="xl:hidden space-y-4">
                  {data.map((item, index) => {
                      return (
                        <div key={item.name} className="flex flex-col space-y-2 p-4 border rounded-lg bg-slate-50/50">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-lg">{item.name}</span>
                                <Badge variant="outline" className={cn("bg-white", item.balance >= 0 ? "text-emerald-600 border-emerald-200" : "text-red-600 border-red-200")}>
                                    {item.balance >= 0 ? "Positivo" : "Negativo"}
                                </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mt-2">
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Resultado</p>
                                    <p className={cn("font-medium", item.balance >= 0 ? "text-emerald-600" : "text-red-600")}>
                                        {item.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Acumulado</p>
                                    <p className="font-medium text-foreground">
                                        {item.accumulatedBalance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </p>
                                </div>
                            </div>
                        </div>
                      )
                  })}
              </div>
          </div>
      </Card>

      {/* Próximos Lançamentos (Upcoming) */}
      <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Próximos Lançamentos</CardTitle>
              </div>
               <Button variant="ghost" size="sm" asChild className="h-8 text-primary">
                 <Link href="/transactions">Ver Tudo</Link>
               </Button>
          </CardHeader>
          <CardContent>
              <div className="space-y-4">      
                   {upcomingTransactions.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Nenhum lançamento previsto.</p>}
                   {upcomingTransactions.map((t) => {
                       const tDate = new Date(t.date);
                       const dateDiff = Math.ceil((tDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                       const monthName = months[tDate.getMonth()].slice(0, 3).toUpperCase();
                       const day = tDate.getDate().toString().padStart(2, '0');
                       
                       return (
                        <div key={t.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-white border rounded-lg flex items-col flex items-center justify-center text-center leading-none">
                                    <div>
                                        <span className="block text-[0.6rem] text-muted-foreground font-bold uppercase">{monthName}</span>
                                        <span className="block text-sm font-bold">{day}</span>
                                    </div>
                                </div>
                                <div>
                                    <p className="font-medium text-sm">{t.description}</p>
                                    <p className="text-xs text-muted-foreground">{t.category}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className={cn("font-bold text-sm", t.type === 'income' ? "text-emerald-600" : "text-foreground")}>
                                    {t.type === 'expense' ? '-' : '+'} R$ {Math.abs(t.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                                <Badge variant="outline" className={cn("text-xs font-normal bg-white", dateDiff <= 3 ? "text-orange-600 border-orange-200" : "text-slate-500 border-slate-200")}>
                                    {dateDiff === 0 ? 'Hoje' : dateDiff === 1 ? 'Amanhã' : `Em ${dateDiff} dias`}
                                </Badge>
                            </div>
                        </div>
                       )
                   })}
              </div>
          </CardContent>
      </Card>

    </div>
  );
}
