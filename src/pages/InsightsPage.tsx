import React from 'react';
import { useMatches } from '@/hooks/useMatches';
import { MatchCard } from '@/components/match/MatchCard';
import { InsightsCard } from '@/components/match/InsightsCard';
import { Spinner } from '@/components/ui/Spinner';
import { isMatchLocked } from '@/utils/date-utils';
import { MatchWithPrediction } from '@/types/match.types';

export const InsightsPage: React.FC = () => {
  const { matches, isLoading } = useMatches();

  if (isLoading) {
    return <div className="flex justify-center p-12"><Spinner size="lg" /></div>;
  }

  // Only show locked matches for insights
  const lockedMatches = matches.filter(m => isMatchLocked(m.kickoff)) as MatchWithPrediction[];

  lockedMatches.sort((a, b) => new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime());

  return (
    <div className="flex flex-col gap-6 pb-12 max-w-4xl mx-auto px-4">
      <div>
        <h1 className="font-bebas text-5xl text-gold mb-2">MATCH INSIGHTS</h1>
        <p className="text-text-secondary">See what the community predicted. Insights are revealed only after a match kicks off.</p>
      </div>

      {lockedMatches.length === 0 ? (
        <div className="text-center p-12 bg-navy-panel rounded-xl border border-border-glass mt-8">
          <p className="text-text-muted">No matches have kicked off yet. Check back later!</p>
        </div>
      ) : (
        <div className="space-y-8 mt-4">
          {lockedMatches.map(match => (
            <div key={match.id} className="bg-navy-panel p-4 rounded-xl border border-border-glass">
              <MatchCard match={match} showInsights />
              <InsightsCard match={match} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
