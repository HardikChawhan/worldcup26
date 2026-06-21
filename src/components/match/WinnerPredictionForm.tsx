import React, { useState } from 'react';
import { MatchWithPrediction, PredictionOutcome } from '@/types/match.types';
import { Button } from '../ui/Button';
import { StakeSlider } from './StakeSlider';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { submitMatchPrediction } from '@/services/predictions.service';
import { MIN_STAKE, formatCurrencyFull } from '@/utils/currency';

interface Props {
  match: MatchWithPrediction;
  onClose: () => void;
}

export const WinnerPredictionForm: React.FC<Props> = ({ match, onClose }) => {
  const { user } = useAuthStore();
  const addToast = useUIStore(s => s.addToast);
  
  const existing = match.userPrediction;
  const [outcome, setOutcome] = useState<PredictionOutcome | null>(existing?.outcome || null);
  const [stake, setStake] = useState<number>(existing?.stake || MIN_STAKE);
  const [loading, setLoading] = useState(false);

  const maxStake = user?.balance || 0;

  const handleSubmit = async () => {
    if (!user || !outcome) return;
    if (stake < MIN_STAKE) {
      addToast({ type: 'error', title: 'Invalid Stake', message: `Minimum stake is ${formatCurrencyFull(MIN_STAKE)}` });
      return;
    }
    if (stake > maxStake && !existing) {
      addToast({ type: 'error', title: 'Insufficient Balance' });
      return;
    }

    setLoading(true);
    try {
      await submitMatchPrediction({
        matchId: match.id,
        userId: user.uid,
        userDisplayName: user.displayName,
        outcome,
        stake,
      });
      addToast({ type: 'success', title: 'Prediction Submitted!' });
      onClose();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const payout = stake * 1.5;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-2">
        <Button 
          variant={outcome === 'HOME_WIN' ? 'primary' : 'secondary'} 
          onClick={() => setOutcome('HOME_WIN')}
        >
          {match.homeTeam.shortName}
        </Button>
        <Button 
          variant={outcome === 'DRAW' ? 'primary' : 'secondary'} 
          onClick={() => setOutcome('DRAW')}
        >
          DRAW
        </Button>
        <Button 
          variant={outcome === 'AWAY_WIN' ? 'primary' : 'secondary'} 
          onClick={() => setOutcome('AWAY_WIN')}
        >
          {match.awayTeam.shortName}
        </Button>
      </div>

      <StakeSlider value={stake} onChange={setStake} max={maxStake} />

      <div className="bg-navy-deep rounded-lg p-4 border border-border-glass flex justify-between items-center">
        <span className="text-text-secondary">Potential Payout (1.5x)</span>
        <span className="text-xl font-bold text-success">{formatCurrencyFull(payout)}</span>
      </div>

      <Button className="w-full" size="lg" disabled={!outcome || loading} onClick={handleSubmit} loading={loading}>
        {existing ? 'Update Prediction' : 'Submit Prediction'}
      </Button>
    </div>
  );
};
