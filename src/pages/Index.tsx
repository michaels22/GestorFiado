import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/hooks/useStore';
import { useAuth } from '@/hooks/useAuth';
import { StatsCard } from '@/components/StatsCard';
import { CustomerCard } from '@/components/CustomerCard';
import { AddCustomerDialog } from '@/components/AddCustomerDialog';
import { CustomerDetailsSheet } from '@/components/CustomerDetailsSheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, DollarSign, AlertCircle, Plus, Search, Store, X, Clock, LogOut, Shield, Loader2 } from 'lucide-react';

type FilterType = 'all' | 'owing' | 'overdue15';

const Index = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { 
    customers, 
    totalDebt, 
    totalCustomers, 
    customersWithDebt, 
    addCustomer, 
    deleteCustomer,
    addTransaction, 
    getCustomerTransactions,
    getLastPaymentDate,
    loading: dataLoading
  } = useStore();
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const selectedCustomer = selectedCustomerId 
    ? customers.find(c => c.id === selectedCustomerId) || null 
    : null;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const FIFTEEN_DAYS_MS = 15 * 24 * 60 * 60 * 1000;

  const filteredCustomers = customers
    .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(c => {
      if (activeFilter === 'owing') return c.balance > 0;
      if (activeFilter === 'overdue15') {
        if (c.balance <= 0) return false;
        const lastPayment = getLastPaymentDate(c.id);
        if (!lastPayment) return true;
        return (new Date().getTime() - new Date(lastPayment).getTime()) > FIFTEEN_DAYS_MS;
      }
      return true;
    })
    .sort((a, b) => b.balance - a.balance);

  const customersOverdue15 = customers.filter(c => {
    if (c.balance <= 0) return false;
    const lastPayment = getLastPaymentDate(c.id);
    if (!lastPayment) return true;
    return (new Date().getTime() - new Date(lastPayment).getTime()) > FIFTEEN_DAYS_MS;
  }).length;

  const handleAddTransaction = async (type: 'debt' | 'payment', amount: number, description: string) => {
    if (selectedCustomerId) {
      await addTransaction(selectedCustomerId, type, amount, description);
    }
  };

  const handleFilterClick = (filter: FilterType) => {
    setActiveFilter(prev => prev === filter ? 'all' : filter);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-foreground/10 rounded-lg">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Gestor de Fiado</h1>
                <p className="text-primary-foreground/80 text-sm">Controle suas vendas a prazo</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => navigate('/admin')}
                  className="text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Admin
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleSignOut}
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            title="Total a Receber"
            value={formatCurrency(totalDebt)}
            icon={<DollarSign className="w-5 h-5 text-primary" />}
            variant="primary"
          />
          <StatsCard
            title="Total de Clientes"
            value={totalCustomers}
            icon={<Users className="w-5 h-5 text-muted-foreground" />}
            onClick={() => setActiveFilter('all')}
            active={activeFilter === 'all'}
          />
          <StatsCard
            title="Clientes Devendo"
            value={customersWithDebt}
            icon={<AlertCircle className="w-5 h-5 text-warning" />}
            variant="warning"
            onClick={() => handleFilterClick('owing')}
            active={activeFilter === 'owing'}
          />
        </div>

        {/* Active Filters */}
        {activeFilter !== 'all' && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Filtro ativo:</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveFilter('all')}
              className="gap-1"
            >
              {activeFilter === 'owing' && 'Clientes devendo'}
              {activeFilter === 'overdue15' && 'Sem pagamento há 15+ dias'}
              <X className="w-3 h-3" />
            </Button>
          </div>
        )}

        {/* Filter for 15+ days */}
        {(activeFilter === 'owing' || activeFilter === 'overdue15') && (
          <Button
            variant={activeFilter === 'overdue15' ? 'warning' : 'outline'}
            size="sm"
            onClick={() => setActiveFilter(activeFilter === 'overdue15' ? 'owing' : 'overdue15')}
            className="gap-2"
          >
            <Clock className="w-4 h-4" />
            Sem pagamento há 15+ dias ({customersOverdue15})
          </Button>
        )}

        {/* Search and Add */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Cliente
          </Button>
        </div>

        {/* Customer List */}
        <div className="space-y-3">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-1">
                {searchQuery ? 'Nenhum cliente encontrado' : 'Nenhum cliente ainda'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'Tente outra busca' : 'Adicione seu primeiro cliente para começar'}
              </p>
              {!searchQuery && (
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Cliente
                </Button>
              )}
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onClick={() => setSelectedCustomerId(customer.id)}
              />
            ))
          )}
        </div>
      </main>

      {/* Dialogs */}
      <AddCustomerDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        onAdd={addCustomer}
      />

      <CustomerDetailsSheet
        customer={selectedCustomer}
        transactions={selectedCustomer ? getCustomerTransactions(selectedCustomer.id) : []}
        open={!!selectedCustomer}
        onOpenChange={(open) => !open && setSelectedCustomerId(null)}
        onAddTransaction={handleAddTransaction}
        onDeleteCustomer={() => selectedCustomer && deleteCustomer(selectedCustomer.id)}
      />
    </div>
  );
};

export default Index;
