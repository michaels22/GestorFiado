import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  variant?: 'default' | 'primary' | 'warning';
  onClick?: () => void;
  active?: boolean;
}

export function StatsCard({ title, value, icon, variant = 'default', onClick, active }: StatsCardProps) {
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component 
      onClick={onClick}
      className={cn(
        "rounded-xl p-5 card-elevated animate-fade-in text-left w-full",
        variant === 'default' && "bg-card",
        variant === 'primary' && "bg-primary text-primary-foreground",
        variant === 'warning' && "bg-warning/10 border border-warning/20",
        onClick && "cursor-pointer hover:ring-2 hover:ring-primary/30 transition-all",
        active && "ring-2 ring-primary"
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className={cn(
            "text-sm font-medium",
            variant === 'default' && "text-muted-foreground",
            variant === 'primary' && "text-primary-foreground/80",
            variant === 'warning' && "text-warning"
          )}>
            {title}
          </p>
          <p className={cn(
            "text-2xl font-bold mt-1",
            variant === 'warning' && "text-foreground"
          )}>
            {value}
          </p>
        </div>
        <div className={cn(
          "p-3 rounded-lg",
          variant === 'default' && "bg-secondary",
          variant === 'primary' && "bg-primary-foreground/10",
          variant === 'warning' && "bg-warning/20"
        )}>
          {icon}
        </div>
      </div>
    </Component>
  );
}
