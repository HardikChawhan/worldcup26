import React from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useBalance } from '@/hooks/useBalance';
import { formatCurrencyFull } from '@/utils/currency';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';

export const ProfilePage: React.FC = () => {
  const { user, isAdmin } = useAuthStore();
  const { balance, transactions, penalties, isLoading } = useBalance();

  if (!user || isLoading) {
    return <div className="flex justify-center p-12"><Spinner size="lg" /></div>;
  }

  return (
    <div className="flex flex-col gap-8 pb-12 max-w-5xl mx-auto px-4">
      <div className="flex items-center gap-6 bg-navy-panel p-8 rounded-2xl border border-border-glass">
        {user.photoURL ? (
          <img src={user.photoURL} alt="Profile" className="w-24 h-24 rounded-full border-4 border-gold" />
        ) : (
          <div className="w-24 h-24 rounded-full border-4 border-gold bg-navy-deep flex items-center justify-center text-3xl font-bebas text-gold">
            {user.displayName.charAt(0)}
          </div>
        )}
        <div>
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            {user.displayName}
            {isAdmin && <span className="text-xs bg-error text-white px-2 py-1 rounded font-bold uppercase tracking-wider">Admin</span>}
          </h1>
          <p className="text-text-secondary">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card glow className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">Current Balance</h3>
          <p className="text-4xl font-bebas text-gold tracking-wide">
            {formatCurrencyFull(balance || user.balance)}
          </p>
        </Card>
        
        <Card className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">Total Predictions</h3>
          <p className="text-4xl font-bebas tracking-wide">0</p>
        </Card>
        
        <Card className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">Penalties Incurred</h3>
          <p className="text-4xl font-bebas tracking-wide text-error">{penalties.length}</p>
        </Card>
      </div>

      <div className="space-y-6 mt-4">
        <h2 className="font-bebas text-3xl text-gold border-b border-border-glass pb-2">Recent Transactions</h2>
        {transactions.length === 0 ? (
          <p className="text-text-muted">No transactions yet.</p>
        ) : (
          <div className="bg-navy-panel rounded-xl overflow-hidden border border-border-glass">
            <table className="w-full text-left">
              <thead className="bg-navy-deep text-text-muted text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-glass">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-glass">
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-primary">
                      {tx.description}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="bg-navy-deep px-2 py-1 rounded text-xs border border-border-glass">
                        {tx.type}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-sm text-right font-bold ${tx.amount > 0 ? 'text-success' : 'text-error'}`}>
                      {tx.amount > 0 ? '+' : ''}{formatCurrencyFull(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
