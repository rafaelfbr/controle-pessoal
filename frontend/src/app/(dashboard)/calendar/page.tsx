"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, CalendarPlus, CheckCircle2, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useFiscalYear } from "@/contexts/fiscal-year-context";

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export default function CalendarPage() {
  const { years, addYear } = useFiscalYear();
  const [newYearInput, setNewYearInput] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAddYear = (e: React.FormEvent) => {
    e.preventDefault();
    const year = parseInt(newYearInput);
    
    if (isNaN(year) || year < 2000 || year > 2100) return; // Basic validation
    if (years.some(y => y.year === year)) {
        alert("Este ano já está cadastrado!");
        return;
    }

    addYear(year);
    setNewYearInput("");
    setIsDialogOpen(false);
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="icon" asChild>
             <Link href="/">
               <ArrowLeft className="h-5 w-5" />
             </Link>
           </Button>
           <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Gestão de Exercícios</h1>
            <p className="text-muted-foreground">Cadastre e gerencie os anos fiscais da plataforma.</p>
           </div>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button>
                    <CalendarPlus className="mr-2 h-4 w-4" /> Novo Exercício
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Abrir Novo Exercício</DialogTitle>
                    <DialogDescription>
                        Ao cadastrar um ano, os 12 meses serão criados automaticamente.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddYear} className="space-y-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="year" className="text-right">Ano</Label>
                        <Input 
                            id="year" 
                            type="number" 
                            placeholder="ex: 2025" 
                            className="col-span-3"
                            value={newYearInput}
                            onChange={(e) => setNewYearInput(e.target.value)}
                            required
                            min="2000"
                            max="2100"
                        />
                    </div>
                    <DialogFooter>
                        <Button type="submit">Cadastrar</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </header>

      <div className="grid gap-6">
        {years.map((fiscalYear) => (
            <Card key={fiscalYear.year} className="border shadow-sm">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl flex items-center gap-2">
                                {fiscalYear.year}
                                <Badge variant={fiscalYear.status === 'Active' ? 'default' : 'secondary'} className="text-xs font-normal">
                                    {fiscalYear.status === 'Active' ? 'Em Andamento' : fiscalYear.status === 'Future' ? 'Futuro' : 'Arquivado'}
                                </Badge>
                            </CardTitle>
                            <CardDescription>
                                {12} meses configurados
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="months" className="border-b-0">
                            <AccordionTrigger className="hover:no-underline py-2 text-sm text-muted-foreground">
                                Visualizar Meses
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
                                    {fiscalYear.months.map((month, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 rounded-lg border bg-slate-50/50">
                                            <span className="font-medium text-sm">{month.name}</span>
                                            {month.status === 'Open' && <Badge variant="outline" className="text-primary bg-primary/10 border-primary/20">Aberto</Badge>}
                                            {month.status === 'Closed' && <Badge variant="secondary" className="text-muted-foreground"><CheckCircle2 className="h-3 w-3 mr-1" /> Fechado</Badge>}
                                            {month.status === 'Future' && <Badge variant="outline" className="text-slate-400 border-dashed"><Clock className="h-3 w-3 mr-1" /> Aguardando</Badge>}
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
