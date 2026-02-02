"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { User, Bell, DollarSign, Wallet } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Configurações</h1>
        <p className="text-muted-foreground">Gerencie suas preferências e dados da conta.</p>
      </div>

      {/* Seção de Perfil */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2 border-b pb-2">
            <User className="h-5 w-5 text-primary" />
            Perfil
        </h2>
        <Card className="border-0 shadow-sm">
            <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
                <CardDescription>Atualize seus dados de identificação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="flex flex-col items-center gap-2">
                        <div className="h-24 w-24 rounded-full bg-slate-200 flex items-center justify-center border-4 border-white shadow-sm overflow-hidden">
                            <User className="h-10 w-10 text-slate-400" />
                        </div>
                        <Button variant="outline" size="sm" className="text-xs">Alterar Foto</Button>
                    </div>
                    <div className="flex-1 space-y-4 w-full">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nome Completo</Label>
                            <Input id="name" defaultValue="Young Alaska" />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" defaultValue="alskayng@gmail.com" readOnly className="bg-muted text-muted-foreground" />
                        </div>
                    </div>
                </div>
                <div className="flex justify-end pt-4">
                     <Button>Salvar Alterações</Button>
                </div>
            </CardContent>
        </Card>
      </div>

      {/* Seção de Preferências */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2 border-b pb-2">
            <SettingsIcon className="h-5 w-5 text-primary" />
            Preferências
        </h2>
        <Card className="border-0 shadow-sm">
            <CardHeader>
                <CardTitle>Geral</CardTitle>
                <CardDescription>Personalize a experiência do aplicativo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-base">Moeda Principal</Label>
                        <p className="text-sm text-muted-foreground">Selecione a moeda padrão para exibição.</p>
                    </div>
                    <Select defaultValue="brl">
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="brl">Real (BRL)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center justify-between">
                     <div className="space-y-0.5">
                        <Label className="text-base">Alertas de Vencimento</Label>
                        <p className="text-sm text-muted-foreground">Notificar quando uma despesa estiver próxima.</p>
                    </div>
                    <Switch defaultChecked />
                </div>

            </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SettingsIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    )
}
