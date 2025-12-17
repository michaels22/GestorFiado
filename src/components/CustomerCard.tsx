import { CustomerWithBalance } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { User, Phone, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CustomerCardProps {
  customer: CustomerWithBalance;
  onClick: () => void;
}

export function CustomerCard({ customer, onClick }: CustomerCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const isOverdue = customer.balance > 0 && customer.lastTransaction && 
    (new Date().getTime() - new Date(customer.lastTransaction).getTime()) > 7 * 24 * 60 * 60 * 1000;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full bg-card rounded-xl p-4 card-elevated text-left transition-all duration-200 animate-fade-in",
        "hover:ring-2 hover:ring-primary/20 focus:outline-none focus:ring-2 focus:ring-primary",
        isOverdue && "ring-2 ring-warning/30"
      )}
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold",
          customer.balance > 0 ? "bg-warning/20 text-warning" : "bg-success/20 text-success"
        )}>
          {customer.name.charAt(0).toUpperCase()}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground truncate">{customer.name}</h3>
            {isOverdue && (
              <span className="px-2 py-0.5 text-xs font-medium bg-warning/20 text-warning rounded-full animate-pulse-soft">
                Pendente
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            {customer.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {customer.phone}
              </span>
            )}
            {customer.lastTransaction && (
              <span>
                Última: {formatDistanceToNow(new Date(customer.lastTransaction), { 
                  addSuffix: true, 
                  locale: ptBR 
                })}
              </span>
            )}
          </div>
        </div>
        
        <div className="text-right flex items-center gap-2">
          <div>
            <p className={cn(
              "font-bold text-lg",
              customer.balance > 0 ? "text-warning" : "text-success"
            )}>
              {formatCurrency(customer.balance)}
            </p>
            <p className="text-xs text-muted-foreground">
              {customer.balance > 0 ? 'Devendo' : 'Em dia'}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </div>
    </button>
  );
}
