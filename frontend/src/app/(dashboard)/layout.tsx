import { Sidebar } from "@/components/sidebar";
import { FiscalYearProvider } from "@/contexts/fiscal-year-context";
import { CategoryProvider } from "@/contexts/category-context";
import { TransactionProvider } from "@/contexts/transaction-context";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-screen md:p-3 md:gap-3">
        <FiscalYearProvider>
            <CategoryProvider>
                <TransactionProvider>
                    <Sidebar className="hidden md:flex shrink-0 h-full rounded-2xl shadow-md border-0" />
                    <main className="flex-1 overflow-hidden h-full bg-white shadow-none md:shadow-md border-0 relative md:rounded-2xl">
                        <div className="h-full overflow-y-auto no-scrollbar">
                            {children}
                        </div>
                    </main>
                </TransactionProvider>
            </CategoryProvider>
        </FiscalYearProvider>
    </div>
  );
}
