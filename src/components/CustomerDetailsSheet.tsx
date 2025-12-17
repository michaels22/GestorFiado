import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CustomerWithBalance, Transaction } from '@/types';
import { Plus, Minus, Phone, Trash2, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface CustomerDetailsSheetProps {
  customer: CustomerWithBalance | null;
  transactions: Transaction[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddTransaction: (type: 'debt' | 'payment', amount: number, description: string) => Promise<void> | void;
  onDeleteCustomer: () => void;
}

export function CustomerDetailsSheet({ 
  customer, 
  transactions, 
  open, 
  onOpenChange, 
  onAddTransaction,
  onDeleteCustomer 
}: CustomerDetailsSheetProps) {
  const [mode, setMode] = useState<'view' | 'debt' | 'payment'>('view');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount.replace(',', '.'));
    if (value > 0 && mode !== 'view') {
      setIsSubmitting(true);
      await onAddTransaction(mode, value, description.trim() || (mode === 'debt' ? 'Compra fiado' : 'Pagamento'));
      setIsSubmitting(false);
      setAmount('');
      setDescription('');
      setMode('view');
    }
  };

  const handleDelete = () => {
    onDeleteCustomer();
    setShowDeleteDialog(false);
    onOpenChange(false);
  };

  if (!customer) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold",
                customer.balance > 0 ? "bg-warning/20 text-warning" : "bg-success/20 text-success"
              )}>
                {customer.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <SheetTitle className="text-xl">{customer.name}</SheetTitle>
                {customer.phone && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" />
                    {customer.phone}
                  </p>
                )}
              </div>
            </div>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            {/* Balance Card */}
            <div className={cn(
              "rounded-xl p-6 text-center",
              customer.balance > 0 ? "bg-warning/10" : "bg-success/10"
            )}>
              <p className="text-sm text-muted-foreground">Saldo Devedor</p>
              <p className={cn(
                "text-3xl font-bold mt-1",
                customer.balance > 0 ? "text-warning" : "text-success"
              )}>
                {formatCurrency(customer.balance)}
              </p>
            </div>

            {/* Action Buttons */}
            {mode === 'view' ? (
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={() => setMode('debt')} variant="warning" className="h-14">
                  <Plus className="w-5 h-5 mr-2" />
                  Nova Dívida
                </Button>
                <Button onClick={() => setMode('payment')} variant="success" className="h-14">
                  <Minus className="w-5 h-5 mr-2" />
                  Pagamento
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-secondary/50 rounded-xl animate-scale-in">
                <h4 className="font-semibold flex items-center gap-2">
                  {mode === 'debt' ? (
                    <>
                      <ArrowDownCircle className="w-5 h-5 text-warning" />
                      Registrar Dívida
                    </>
                  ) : (
                    <>
                      <ArrowUpCircle className="w-5 h-5 text-success" />
                      Registrar Pagamento
                    </>
                  )}
                </h4>
                
                <div className="space-y-2">
                  <Label htmlFor="amount">Valor (R$) *</Label>
                  <Input
                    id="amount"
                    type="text"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    autoFocus
                    className="text-lg h-12"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Descrição (opcional)</Label>
                  <Textarea
                    id="description"
                    placeholder={mode === 'debt' ? 'Ex: 2 cervejas\n1 refrigerante\n1 pacote de salgadinho' : 'Ex: Pagamento parcial'}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="resize-none"
                  />
                </div>
                
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setMode('view')} className="flex-1">
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={!amount || parseFloat(amount.replace(',', '.')) <= 0 || isSubmitting}
                    variant={mode === 'debt' ? 'warning' : 'success'}
                    className="flex-1"
                  >
                    {isSubmitting ? 'Salvando...' : 'Confirmar'}
                  </Button>
                </div>
              </form>
            )}

            {/* Transaction History */}
            <div>
              <h4 className="font-semibold mb-3">Histórico</h4>
              {transactions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma transação ainda
                </p>
              ) : (
                <div className="space-y-2">
                  {transactions.map((t) => (
                    <div 
                      key={t.id} 
                      className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg animate-slide-in"
                    >
                      <div className={cn(
                        "p-2 rounded-full",
                        t.type === 'debt' ? "bg-warning/20" : "bg-success/20"
                      )}>
                        {t.type === 'debt' ? (
                          <ArrowDownCircle className="w-4 h-4 text-warning" />
                        ) : (
                          <ArrowUpCircle className="w-4 h-4 text-success" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{t.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(t.createdAt), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                      <p className={cn(
                        "font-semibold",
                        t.type === 'debt' ? "text-warning" : "text-success"
                      )}>
                        {t.type === 'debt' ? '+' : '-'}{formatCurrency(t.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Delete Button */}
            <Button 
              variant="ghost" 
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Excluir Cliente
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as transações de {customer.name} serão perdidas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
