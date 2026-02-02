"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';

export type MonthStatus = 'Open' | 'Closed' | 'Future';
export type YearStatus = 'Active' | 'Archived' | 'Future';

export interface Month {
  name: string;
  status: MonthStatus;
}

export interface FiscalYear {
  year: number;
  status: YearStatus;
  months: Month[];
}

interface FiscalYearContextType {
  years: FiscalYear[];
  addYear: (year: number) => void;
  getYear: (year: number) => FiscalYear | undefined;
}

const FiscalYearContext = createContext<FiscalYearContextType | undefined>(undefined);

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const initialYears: FiscalYear[] = [
  {
    year: 2024,
    status: 'Active',
    months: monthNames.map((name, index) => ({
      name,
      status: index < 2 ? 'Closed' : index === 2 ? 'Open' : 'Future'
    }))
  },
  {
      year: 2025,
      status: 'Future',
      months: monthNames.map(name => ({ name, status: 'Future' }))
  },
  {
      year: 2026,
      status: 'Future',
      months: monthNames.map(name => ({ name, status: 'Future' }))
  }
];

export function FiscalYearProvider({ children }: { children: React.ReactNode }) {
  const [years, setYears] = useState<FiscalYear[]>(initialYears);

  const addYear = (year: number) => {
    if (years.some(y => y.year === year)) return;

    const newYear: FiscalYear = {
      year,
      status: 'Future',
      months: monthNames.map(name => ({ name, status: 'Future' }))
    };

    setYears(prev => [...prev, newYear].sort((a, b) => b.year - a.year));
  };

  const getYear = (year: number) => years.find(y => y.year === year);

  return (
    <FiscalYearContext.Provider value={{ years, addYear, getYear }}>
      {children}
    </FiscalYearContext.Provider>
  );
}

export function useFiscalYear() {
  const context = useContext(FiscalYearContext);
  if (context === undefined) {
    throw new Error('useFiscalYear must be used within a FiscalYearProvider');
  }
  return context;
}
