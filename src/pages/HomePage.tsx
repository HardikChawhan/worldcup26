import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Calendar, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/stores/auth.store';
import { useTournamentStore } from '@/stores/tournament.store';
import { useBalance } from '@/hooks/useBalance';
import { formatCurrencyFull } from '@/utils/currency';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const tournamentState = useTournamentStore((s) => s.state);
  const { balance } = useBalance();

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-navy-panel border border-border-glass p-8 md:p-12 text-center"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold to-transparent opacity-50" />
        <div className="flex justify-center mb-6">
          <Trophy className="w-16 h-16 text-gold" />
        </div>
        <h1 className="font-bebas text-5xl md:text-7xl text-text-primary tracking-wider mb-2">WORLD CUP ORACLE</h1>
        <p className="text-xl text-text-secondary">
          {tournamentState?.currentStage.replace(/_/g, ' ')}
        </p>
      </motion.section>

      {/* Stats Grid */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <Card glow className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">My Balance</h3>
          <p className="text-3xl font-bebas text-gold tracking-wide">
            {formatCurrencyFull(balance || user?.balance || 0)}
          </p>
        </Card>
        <Card className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">Predictions Made</h3>
          <p className="text-3xl font-bebas tracking-wide">0 / 104</p>
        </Card>
        <Card className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">Bracket Status</h3>
          <p className="text-3xl font-bebas tracking-wide text-info">PENDING</p>
        </Card>
        <Card className="text-center">
          <h3 className="text-text-muted text-sm font-semibold mb-2">Total Wins</h3>
          <p className="text-3xl font-bebas tracking-wide text-success">0</p>
        </Card>
      </motion.section>

      {/* Quick Actions */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Button size="lg" onClick={() => navigate('/predictions')} className="w-full py-8 text-lg" icon={<Calendar className="w-5 h-5" />}>
          Make Predictions
        </Button>
        <Button size="lg" onClick={() => navigate('/bracket')} className="w-full py-8 text-lg" variant="secondary" icon={<Trophy className="w-5 h-5" />}>
          Build Bracket
        </Button>
        <Button size="lg" onClick={() => navigate('/insights')} className="w-full py-8 text-lg" variant="secondary" icon={<BarChart3 className="w-5 h-5" />}>
          View Insights
        </Button>
      </motion.section>
    </div>
  );
};
