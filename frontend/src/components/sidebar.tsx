"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    LayoutDashboard,
    CreditCard,
    ArrowLeftRight,
    Wallet,
    Settings,
    HelpCircle,
    User,
    Disc,
    ChevronLeft,
    ChevronRight,
    Coins,
    Calendar,
    Tags,
    BarChart3,
    LogOut,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { UserButton, SignOutButton } from "@clerk/nextjs";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={cn("pb-12 h-full bg-[#68D9A6] flex flex-col justify-between transition-all duration-300", isCollapsed ? "w-[80px]" : "w-64", className)}>
      <div className="space-y-4 py-8">
        <div className={cn("px-6 flex items-center gap-2 mb-2", isCollapsed ? "justify-center px-2" : "")}>
           <div className="h-10 w-10 shrink-0">
             <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
                {/* Outer Ring */}
                <circle cx="50" cy="50" r="48" fill="#FBBF24" />
                {/* Inner Circle */}
                <circle cx="50" cy="50" r="38" fill="#D97706" />
                {/* Dollar Sign - Using Text for perfect shape */}
                <text x="50" y="50" fontFamily="sans-serif" fontWeight="bold" fontSize="55" textAnchor="middle" dominantBaseline="central" fill="#FBBF24">$</text>
             </svg>
           </div>
           {!isCollapsed && <span className="text-xl font-bold tracking-tight text-[#171717] truncate">RF Finance</span>}
        </div>
        
        <div className="px-4 py-2">
          <div className="space-y-1">
            <Button variant="ghost" className={cn("w-full justify-start", isCollapsed ? "justify-center px-0" : "", pathname === "/" ? "bg-[#171717] text-white hover:bg-[#171717]/90 hover:text-white" : "hover:bg-white/10 hover:text-[#171717]")} asChild>
              <Link href="/" title="Dashboard">
                <LayoutDashboard className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                {!isCollapsed && "Dashboard"}
              </Link>
            </Button>
            <Button variant="ghost" className={cn("w-full justify-start", isCollapsed ? "justify-center px-0" : "", pathname === "/transactions" ? "bg-[#171717] text-white hover:bg-[#171717]/90 hover:text-white" : "hover:bg-white/10 hover:text-[#171717]")} asChild>
              <Link href="/transactions" title="Movimentações">
                <ArrowLeftRight className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                {!isCollapsed && "Movimentações"}
              </Link>
            </Button>
            <Button variant="ghost" className={cn("w-full justify-start", isCollapsed ? "justify-center px-0" : "", pathname === "/calendar" ? "bg-[#171717] text-white hover:bg-[#171717]/90 hover:text-white" : "hover:bg-white/10 hover:text-[#171717]")} asChild>
               <Link href="/calendar" title="Calendário">
                <Calendar className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                {!isCollapsed && "Calendário"}
               </Link>
            </Button>
            <Button variant="ghost" className={cn("w-full justify-start", isCollapsed ? "justify-center px-0" : "", pathname === "/categories" ? "bg-[#171717] text-white hover:bg-[#171717]/90 hover:text-white" : "hover:bg-white/10 hover:text-[#171717]")} asChild>
               <Link href="/categories" title="Categorias">
                <Tags className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                {!isCollapsed && "Categorias"}
               </Link>
            </Button>
            <Button variant="ghost" className={cn("w-full justify-start", isCollapsed ? "justify-center px-0" : "", pathname === "/reports" ? "bg-[#171717] text-white hover:bg-[#171717]/90 hover:text-white" : "hover:bg-white/10 hover:text-[#171717]")} asChild>
               <Link href="/reports" title="Relatórios">
                <BarChart3 className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                {!isCollapsed && "Relatórios"}
               </Link>
            </Button>
            <Button variant="ghost" className={cn("w-full justify-start", isCollapsed ? "justify-center px-0" : "", pathname === "/settings" ? "bg-[#171717] text-white hover:bg-[#171717]/90 hover:text-white" : "hover:bg-white/10 hover:text-[#171717]")} asChild>
                <Link href="/settings" title="Configurações">
                 <Settings className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                 {!isCollapsed && "Configurações"}
                </Link>
            </Button>
            
            <div className="pt-2 mt-2 border-t border-black/5">
                <SignOutButton>
                    <Button variant="ghost" className={cn("w-full justify-start hover:bg-white/10 hover:text-[#171717]", isCollapsed ? "justify-center px-0" : "")}>
                        <LogOut className={cn("h-4 w-4", isCollapsed ? "mr-0" : "mr-2")} />
                        {!isCollapsed && "Sair"}
                    </Button>
                </SignOutButton>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Profile Section */}
      <div className="px-6 py-6 border-t bg-muted/20 relative group">
         <Button 
            variant="ghost" 
            size="icon" 
            className="absolute -right-3 top-[-12px] h-6 w-6 rounded-full border bg-white shadow-md flex z-50 text-slate-500 hover:text-slate-900"
            onClick={() => setIsCollapsed(!isCollapsed)}
         >
            {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
         </Button>

         <div className={cn("flex items-center gap-3 pl-1", isCollapsed ? "justify-center" : "")}>
             <UserButton 
                showName={!isCollapsed} 
                appearance={{
                    elements: {
                        userButtonBox: "flex-row-reverse",
                        userButtonOuterIdentifier: "font-medium text-sm text-slate-700",
                        avatarBox: "h-9 w-9"
                    }
                }}
             />
         </div>

      </div>
    </div>
  );
}
