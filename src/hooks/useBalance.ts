import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { getUserTransactions, getUserPenalties } from '@/services/user.service';
import { Transaction, Penalty } from '@/types/user.types';

export function useBalance() {
  const user = useAuthStore((s) => s.user);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      if (!user) {
        setIsLoading(false);
        return;
      }
      try {
        const [txs, pens] = await Promise.all([
          getUserTransactions(user.uid),
          getUserPenalties(user.uid),
        ]);
        setTransactions(txs);
        setPenalties(pens);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    fetch();
  }, [user]);

  return {
    balance: user?.balance ?? 0,
    transactions,
    penalties,
    isLoading,
  };
}
