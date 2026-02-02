import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showText?: boolean;
}

export function BrandLogo({ className, showText = true }: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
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
        {showText && <span className="text-xl font-bold tracking-tight text-[#171717] truncate">RF Finance</span>}
    </div>
  );
}
