import { BracketMatch, BracketRound as BracketRoundType } from '@/types/bracket.types';

interface Props {
  round: BracketRoundType;
  matches: BracketMatch[];
  title: string;
}

export const BracketRound: React.FC<Props> = ({ round, matches, title }) => {
  return (
    <div className="flex flex-col min-w-[200px] shrink-0">
      <div className="text-center font-bebas text-gold text-xl mb-6 bg-navy-panel py-2 rounded-t-lg border-b border-border-gold">
        {title}
      </div>
      <div className="flex-1 flex flex-col justify-around py-4 gap-8">
        {matches.map((match) => (
          <div key={match.id} className="p-2 border border-border-glass bg-navy-deep rounded mb-2 text-center text-sm">
            {match.homeTeamId || 'TBD'} vs {match.awayTeamId || 'TBD'}
          </div>
        ))}
      </div>
    </div>
  );
};
