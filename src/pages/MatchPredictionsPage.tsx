import React, { useState } from 'react';
import { useMatches } from '@/hooks/useMatches';
import { useAllUserPredictions } from '@/hooks/usePredictions';
import { MatchCard } from '@/components/match/MatchCard';
import { PredictionModal } from '@/components/match/PredictionModal';
import { MatchWithPrediction } from '@/types/match.types';
import { Spinner } from '@/components/ui/Spinner';

export const MatchPredictionsPage: React.FC = () => {
  const { matches, isLoading } = useMatches();
  const { predictions, scorePredictions, isLoading: predsLoading } = useAllUserPredictions(''); // Empty string meaning current user
  
  const [activeModalMatch, setActiveModalMatch] = useState<MatchWithPrediction | null>(null);

  if (isLoading || predsLoading) {
    return <div className="flex justify-center p-12"><Spinner size="lg" /></div>;
  }

  // Combine matches with predictions
  const matchesWithPredictions: MatchWithPrediction[] = matches.map(match => ({
    ...match,
    userPrediction: predictions?.find(p => p.matchId === match.id) || null,
    userScorePrediction: scorePredictions?.find(p => p.matchId === match.id) || null,
  }));

  // Simple sorting: live first, then upcoming, then finished
  matchesWithPredictions.sort((a, b) => {
    if (a.status === 'LIVE' && b.status !== 'LIVE') return -1;
    if (b.status === 'LIVE' && a.status !== 'LIVE') return 1;
    return new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime();
  });

  return (
    <div className="flex flex-col gap-6 pb-12 max-w-7xl mx-auto px-4">
      <div>
        <h1 className="font-bebas text-5xl text-gold mb-2">MATCH PREDICTIONS</h1>
        <p className="text-text-secondary">Predict match outcomes and exact scores to climb the leaderboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {matchesWithPredictions.map(match => (
          <MatchCard 
            key={match.id} 
            match={match} 
            onPredict={() => setActiveModalMatch(match)}
          />
        ))}
      </div>

      <PredictionModal 
        isOpen={!!activeModalMatch}
        onClose={() => setActiveModalMatch(null)}
        match={activeModalMatch}
      />
    </div>
  );
};
