import React, { useEffect, useState } from 'react';
import { Match, MatchPrediction, ScorePrediction } from '@/types/match.types';
import { Card } from '../ui/Card';
import { getMatchPredictions, getMatchScorePredictions } from '@/services/predictions.service';

interface Props {
  match: Match;
}

export const InsightsCard: React.FC<Props> = ({ match }) => {
  const [winnerPreds, setWinnerPreds] = useState<MatchPrediction[]>([]);
  const [scorePreds, setScorePreds] = useState<ScorePrediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [wp, sp] = await Promise.all([
          getMatchPredictions(match.id),
          getMatchScorePredictions(match.id),
        ]);
        setWinnerPreds(wp);
        setScorePreds(sp);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [match.id]);

  if (loading) return <div className="animate-pulse h-32 bg-glass rounded-lg"></div>;

  const homeWins = winnerPreds.filter(p => p.outcome === 'HOME_WIN').length;
  const awayWins = winnerPreds.filter(p => p.outcome === 'AWAY_WIN').length;
  const draws = winnerPreds.filter(p => p.outcome === 'DRAW').length;
  const total = winnerPreds.length;

  const homePct = total ? Math.round((homeWins / total) * 100) : 0;
  const awayPct = total ? Math.round((awayWins / total) * 100) : 0;
  const drawPct = total ? Math.round((draws / total) * 100) : 0;

  // Most popular scores
  const scoreCounts: Record<string, number> = {};
  scorePreds.forEach(p => {
    const key = `${p.homeScore}-${p.awayScore}`;
    scoreCounts[key] = (scoreCounts[key] || 0) + 1;
  });
  const popularScores = Object.entries(scoreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <Card className="mt-4 p-4 border-gold/30">
      <h3 className="font-bebas text-xl text-gold mb-4">Community Insights</h3>
      
      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>{match.homeTeam.shortName} ({homePct}%)</span>
            <span>Draw ({drawPct}%)</span>
            <span>{match.awayTeam.shortName} ({awayPct}%)</span>
          </div>
          <div className="h-2 w-full flex rounded overflow-hidden">
            <div style={{ width: `${homePct}%` }} className="bg-success"></div>
            <div style={{ width: `${drawPct}%` }} className="bg-warning"></div>
            <div style={{ width: `${awayPct}%` }} className="bg-info"></div>
          </div>
          <div className="text-xs text-text-muted mt-1 text-right">{total} predictions</div>
        </div>

        {scorePreds.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-text-secondary mb-2">Popular Scores</h4>
            <div className="flex flex-wrap gap-2">
              {popularScores.map(([score, count]) => (
                <div key={score} className="bg-navy-deep px-3 py-1 rounded text-sm border border-border-glass">
                  <span className="font-bebas mr-2">{score}</span>
                  <span className="text-text-muted text-xs">({count})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
