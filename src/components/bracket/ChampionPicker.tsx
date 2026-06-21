import React from 'react';
import { BracketTeam } from '@/types/bracket.types';
import { cn } from '@/utils/cn';

interface Props {
  teams: BracketTeam[];
  selectedId: string | null;
  onSelect: (teamId: string) => void;
  isLocked: boolean;
}

export const ChampionPicker: React.FC<Props> = ({ teams, selectedId, onSelect, isLocked }) => {
  return (
    <div className="bg-navy-panel p-6 rounded-xl border border-border-glass mt-8">
      <h2 className="font-bebas text-3xl text-gold mb-2 text-center">Who will lift the trophy?</h2>
      <p className="text-text-muted text-center mb-6">+₹5,000 Bonus for correct champion</p>
      
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
        {teams.map((team) => {
          const isSelected = selectedId === team.id;
          return (
            <button
              key={team.id}
              onClick={() => !isLocked && onSelect(team.id)}
              disabled={isLocked}
              className={cn(
                "flex flex-col items-center p-2 rounded-lg transition-all",
                isSelected ? "bg-gold/20 border border-gold" : "bg-navy-deep border border-border-glass hover:bg-glass",
                isLocked && !isSelected && "opacity-50 cursor-not-allowed"
              )}
            >
              <span className="text-2xl mb-1">{team.crest}</span>
              <span className="text-xs font-semibold text-center truncate w-full">{team.shortName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
