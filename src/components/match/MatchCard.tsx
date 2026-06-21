import React from 'react';
import { Match, MatchWithPrediction } from '@/types/match.types';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatKickoffTime, getTimeUntilKickoff, isMatchLocked } from '@/utils/date-utils';
import { formatCurrencyFull } from '@/utils/currency';
import { Clock, Lock } from 'lucide-react';
import { cn } from '@/utils/cn';

interface MatchCardProps {
  match: MatchWithPrediction;
  onPredict?: (match: MatchWithPrediction) => void;
  showInsights?: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onPredict, showInsights }) => {
  const locked = isMatchLocked(match.kickoff);
  const hasWinnerPrediction = !!match.userPrediction;
  const hasScorePrediction = !!match.userScorePrediction;
  
  const getStatusBadge = () => {
    switch (match.status) {
      case 'LIVE': return <Badge variant="warning" dot>LIVE</Badge>;
      case 'FINISHED': return <Badge variant="success">FT</Badge>;
      case 'POSTPONED': return <Badge variant="error">POSTPONED</Badge>;
      default: return locked ? <Badge variant="muted"><Lock className="w-3 h-3 mr-1" /> LOCKED</Badge> : <Badge variant="info">UPCOMING</Badge>;
    }
  };

  return (
    <Card className="flex flex-col relative overflow-hidden" glow={hasWinnerPrediction || hasScorePrediction}>
      {match.group && (
        <div className="absolute top-0 left-0 bg-gold/10 text-gold text-xs font-semibold px-2 py-1 rounded-br-lg">
          {match.group}
        </div>
      )}
      
      <div className="flex justify-between items-center mb-4 mt-2">
        <div className="flex items-center text-xs text-text-muted">
          <Clock className="w-3 h-3 mr-1" />
          {formatKickoffTime(match.kickoff)}
        </div>
        {getStatusBadge()}
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col items-center flex-1">
          <span className="text-3xl mb-2" title={match.homeTeam.name}>{match.homeTeam.crest}</span>
          <span className="font-semibold text-center text-sm truncate w-full">{match.homeTeam.shortName}</span>
        </div>
        
        <div className="flex flex-col items-center px-4">
          {(match.status === 'LIVE' || match.status === 'FINISHED') ? (
            <div className="text-2xl font-bold font-bebas tracking-wider bg-navy-deep px-3 py-1 rounded-md border border-border-glass">
              {match.homeScore} - {match.awayScore}
            </div>
          ) : (
            <span className="text-text-muted font-bold">VS</span>
          )}
        </div>
        
        <div className="flex flex-col items-center flex-1">
          <span className="text-3xl mb-2" title={match.awayTeam.name}>{match.awayTeam.crest}</span>
          <span className="font-semibold text-center text-sm truncate w-full">{match.awayTeam.shortName}</span>
        </div>
      </div>

      <div className="mt-auto space-y-2">
        {hasWinnerPrediction && (
          <div className="bg-glass rounded p-2 flex justify-between items-center text-sm">
            <span className="text-text-secondary">Winner:</span>
            <span className={cn("font-medium", match.userPrediction?.won === true ? "text-success" : match.userPrediction?.won === false ? "text-error" : "text-gold")}>
              {match.userPrediction?.outcome === 'HOME_WIN' ? match.homeTeam.shortName : match.userPrediction?.outcome === 'AWAY_WIN' ? match.awayTeam.shortName : 'DRAW'}
              {match.userPrediction?.settled && ` (${formatCurrencyFull(match.userPrediction.payout || 0)})`}
            </span>
          </div>
        )}
        
        {hasScorePrediction && (
          <div className="bg-glass rounded p-2 flex justify-between items-center text-sm">
            <span className="text-text-secondary">Score:</span>
            <span className={cn("font-medium", (match.userScorePrediction?.multiplier || 0) > 0 ? "text-success" : match.userScorePrediction?.settled ? "text-error" : "text-gold")}>
              {match.userScorePrediction?.homeScore} - {match.userScorePrediction?.awayScore}
              {match.userScorePrediction?.settled && ` (${formatCurrencyFull(match.userScorePrediction.payout || 0)})`}
            </span>
          </div>
        )}

        {!showInsights && (
          <Button 
            className="w-full mt-2" 
            variant={hasWinnerPrediction || hasScorePrediction ? "secondary" : "primary"}
            disabled={locked && (!hasWinnerPrediction && !hasScorePrediction)}
            onClick={() => onPredict?.(match)}
          >
            {locked ? 'View Details' : (hasWinnerPrediction || hasScorePrediction) ? 'Update Prediction' : 'Predict Now'}
          </Button>
        )}
        {showInsights && (
          <Button className="w-full mt-2" variant="secondary" onClick={() => onPredict?.(match)}>
            View Insights
          </Button>
        )}
      </div>
      
      {!locked && !hasWinnerPrediction && !hasScorePrediction && (
        <div className="text-center text-xs text-text-muted mt-3">
          Locks {getTimeUntilKickoff(match.kickoff)}
        </div>
      )}
    </Card>
  );
};
