import React, { useState } from 'react';
import { MatchWithPrediction } from '@/types/match.types';
import { Button } from '../ui/Button';
import { StakeSlider } from './StakeSlider';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { submitScorePrediction } from '@/services/predictions.service';
import { MIN_STAKE, formatCurrencyFull } from '@/utils/currency';

interface Props {
  match: MatchWithPrediction;
  onClose: () => void;
}

export const ScorePredictionForm: React.FC<Props> = ({ match, onClose }) => {
  const { user } = useAuthStore();
  const addToast = useUIStore(s => s.addToast);
  
  const existing = match.userScorePrediction;
  const [homeScore, setHomeScore] = useState<number>(existing?.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState<number>(existing?.awayScore ?? 0);
  const [stake, setStake] = useState<number>(existing?.stake || MIN_STAKE);
  const [loading, setLoading] = useState(false);

  const maxStake = user?.balance || 0;

  const handleSubmit = async () => {
    if (!user) return;
    if (stake < MIN_STAKE) {
      addToast({ type: 'error', title: 'Invalid Stake' });
      return;
    }
    if (stake > maxStake && !existing) {
      addToast({ type: 'error', title: 'Insufficient Balance' });
      return;
    }

    setLoading(true);
    try {
      await submitScorePrediction({
        matchId: match.id,
        userId: user.uid,
        userDisplayName: user.displayName,
        homeScore,
        awayScore,
        stake,
      });
      addToast({ type: 'success', title: 'Score Prediction Submitted!' });
      onClose();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-center items-center gap-6">
        <div className="flex flex-col items-center">
          <span className="text-sm text-text-muted mb-2">{match.homeTeam.shortName}</span>
          <button 
            className="w-12 h-12 bg-navy-deep border border-border-glass rounded text-2xl"
            onClick={() => setHomeScore(s => s + 1)}
          >+</button>
          <div className="text-4xl font-bebas my-2">{homeScore}</div>
          <button 
            className="w-12 h-12 bg-navy-deep border border-border-glass rounded text-2xl"
            onClick={() => setHomeScore(s => Math.max(0, s - 1))}
          >-</button>
        </div>
        
        <div className="text-xl text-text-muted font-bold">VS</div>
        
        <div className="flex flex-col items-center">
          <span className="text-sm text-text-muted mb-2">{match.awayTeam.shortName}</span>
          <button 
            className="w-12 h-12 bg-navy-deep border border-border-glass rounded text-2xl"
            onClick={() => setAwayScore(s => s + 1)}
          >+</button>
          <div className="text-4xl font-bebas my-2">{awayScore}</div>
          <button 
            className="w-12 h-12 bg-navy-deep border border-border-glass rounded text-2xl"
            onClick={() => setAwayScore(s => Math.max(0, s - 1))}
          >-</button>
        </div>
      </div>

      <StakeSlider value={stake} onChange={setStake} max={maxStake} />

      <div className="bg-navy-deep rounded-lg p-3 border border-border-glass text-sm text-text-secondary space-y-1">
        <div className="flex justify-between"><span>Exact Score:</span> <span className="text-success">5.0x ({formatCurrencyFull(stake * 5)})</span></div>
        <div className="flex justify-between"><span>Winner + Goal Diff:</span> <span className="text-success">3.5x ({formatCurrencyFull(stake * 3.5)})</span></div>
        <div className="flex justify-between"><span>Winner + One Score:</span> <span className="text-success">2.5x ({formatCurrencyFull(stake * 2.5)})</span></div>
        <div className="flex justify-between"><span>Winner Only:</span> <span className="text-success">2.0x ({formatCurrencyFull(stake * 2)})</span></div>
      </div>

      <Button className="w-full" size="lg" disabled={loading} onClick={handleSubmit} loading={loading}>
        {existing ? 'Update Score Prediction' : 'Submit Score Prediction'}
      </Button>
    </div>
  );
};
