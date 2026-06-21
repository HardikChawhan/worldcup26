import React, { useState } from 'react';
import { MatchWithPrediction } from '@/types/match.types';
import { Modal } from '../ui/Modal';
import { WinnerPredictionForm } from './WinnerPredictionForm';
import { ScorePredictionForm } from './ScorePredictionForm';
import { isMatchLocked } from '@/utils/date-utils';

interface PredictionModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: MatchWithPrediction | null;
}

export const PredictionModal: React.FC<PredictionModalProps> = ({ isOpen, onClose, match }) => {
  const [activeTab, setActiveTab] = useState<'WINNER' | 'SCORE'>('WINNER');

  if (!match) return null;
  const locked = isMatchLocked(match.kickoff);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`} size="lg">
      {locked ? (
        <div className="p-6 text-center space-y-4">
          <div className="text-error font-bold text-xl mb-2">Predictions Locked</div>
          <p className="text-text-secondary">This match has already started. Predictions cannot be modified.</p>
        </div>
      ) : (
        <div className="flex flex-col">
          <div className="flex border-b border-border-glass mb-4">
            <button
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'WINNER' ? 'text-gold border-b-2 border-gold' : 'text-text-muted hover:text-text-primary'}`}
              onClick={() => setActiveTab('WINNER')}
            >
              Match Winner (1.5x)
            </button>
            <button
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'SCORE' ? 'text-gold border-b-2 border-gold' : 'text-text-muted hover:text-text-primary'}`}
              onClick={() => setActiveTab('SCORE')}
            >
              Exact Score (Up to 5x)
            </button>
          </div>

          <div className="p-2">
            {activeTab === 'WINNER' ? (
              <WinnerPredictionForm match={match} onClose={onClose} />
            ) : (
              <ScorePredictionForm match={match} onClose={onClose} />
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};
