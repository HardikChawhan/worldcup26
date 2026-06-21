import React, { useState, useEffect } from 'react';
import { useBracket } from '@/hooks/useBracket';
import { useTournamentStore } from '@/stores/tournament.store';
import { BracketBuilder } from '@/components/bracket/BracketBuilder';
import { ChampionPicker } from '@/components/bracket/ChampionPicker';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/stores/auth.store';
import { submitUserBracket, saveUserBracket } from '@/services/bracket.service';
import { useUIStore } from '@/stores/ui.store';
import { generateEmptyBracket } from '@/utils/bracket-utils';
import { BracketSubmission, BracketTeam } from '@/types/bracket.types';

// Mock list of 32 teams for the champion picker
const MOCK_TEAMS: BracketTeam[] = [
  { id: 't1', name: 'Brazil', shortName: 'BRA', crest: '🇧🇷', qualified: true },
  { id: 't2', name: 'France', shortName: 'FRA', crest: '🇫🇷', qualified: true },
  { id: 't3', name: 'Argentina', shortName: 'ARG', crest: '🇦🇷', qualified: true },
  { id: 't4', name: 'England', shortName: 'ENG', crest: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', qualified: true },
  { id: 't5', name: 'Spain', shortName: 'ESP', crest: '🇪🇸', qualified: true },
  { id: 't6', name: 'Germany', shortName: 'GER', crest: '🇩🇪', qualified: true },
  { id: 't7', name: 'Portugal', shortName: 'POR', crest: '🇵🇹', qualified: true },
  { id: 't8', name: 'Italy', shortName: 'ITA', crest: '🇮🇹', qualified: true },
];

export const BracketPage: React.FC = () => {
  const { user } = useAuthStore();
  const { bracket, isLoading, isSubmitted, isLocked } = useBracket();
  const isSubmissionOpen = useTournamentStore((s) => s.isBracketSubmissionOpen());
  const addToast = useUIStore((s) => s.addToast);
  
  const [localBracket, setLocalBracket] = useState<BracketSubmission | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (bracket) {
      setLocalBracket(bracket);
    } else if (user) {
      setLocalBracket(generateEmptyBracket(user.uid, user.displayName));
    }
  }, [bracket, user]);

  if (isLoading || !localBracket) {
    return <div className="flex justify-center p-12"><Spinner size="lg" /></div>;
  }

  const handleUpdateMatch = (matchId: string, winnerId: string) => {
    if (isLocked || !isSubmissionOpen) return;
    setLocalBracket((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        predictions: { ...prev.predictions, [matchId]: winnerId },
      };
    });
  };

  const handleSelectChampion = (teamId: string) => {
    if (isLocked || !isSubmissionOpen) return;
    setLocalBracket((prev) => prev ? { ...prev, champion: teamId } : prev);
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await saveUserBracket(user.uid, localBracket);
      addToast({ type: 'success', title: 'Draft Saved' });
    } catch (e: any) {
      addToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    // Basic validation
    if (!localBracket.champion) {
      addToast({ type: 'error', title: 'Missing Champion', message: 'You must select a champion before submitting.' });
      return;
    }
    setSaving(true);
    try {
      await saveUserBracket(user.uid, localBracket);
      await submitUserBracket(user.uid);
      addToast({ type: 'success', title: 'Bracket Submitted!', message: 'Your bracket is now locked.' });
    } catch (e: any) {
      addToast({ type: 'error', title: 'Error', message: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-12 px-4 max-w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-bebas text-5xl text-gold mb-2">BRACKET PREDICTOR</h1>
          <p className="text-text-secondary">Predict the entire knockout stage. Submission locks before the Round of 32.</p>
        </div>
        
        <div className="flex gap-2">
          {!isSubmitted && isSubmissionOpen && (
            <>
              <Button variant="secondary" onClick={handleSaveDraft} loading={saving} disabled={saving}>Save Draft</Button>
              <Button onClick={handleSubmit} loading={saving} disabled={saving}>Submit Bracket</Button>
            </>
          )}
        </div>
      </div>

      {isSubmitted && (
        <div className="bg-success/20 border border-success/50 text-success p-4 rounded-xl text-center font-semibold">
          Your bracket is submitted and locked. Good luck!
        </div>
      )}

      {!isSubmissionOpen && !isSubmitted && (
        <div className="bg-error/20 border border-error/50 text-error p-4 rounded-xl text-center font-semibold">
          Bracket submission is currently closed.
        </div>
      )}

      <BracketBuilder 
        bracket={localBracket} 
        isLocked={isSubmitted || !isSubmissionOpen}
        onUpdateMatch={handleUpdateMatch}
      />

      <ChampionPicker 
        teams={MOCK_TEAMS} 
        selectedId={localBracket.champion} 
        onSelect={handleSelectChampion}
        isLocked={isSubmitted || !isSubmissionOpen}
      />
    </div>
  );
};
