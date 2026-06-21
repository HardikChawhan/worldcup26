import { settleMatch, SettlementResult } from './settlement.service';
import { getMatches } from './matches.service';

export interface TournamentSimulationResult {
  matchesSimulated: number;
  totalPredictionsSettled: number;
  totalBracketsScored: number;
  finalRevealTriggered: boolean;
  durationMs: number;
}

export async function simulateEntireTournament(
  adminUserId: string,
  onProgress?: (completed: number, total: number, stage: string) => void
): Promise<TournamentSimulationResult> {
  const start = Date.now();
  let matchesSimulated = 0;
  let totalPredictionsSettled = 0;

  const matches = await getMatches();
  const total = matches.length;

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    if (match.status !== 'FINISHED' || match.settled) continue; // Only simulate completed/unsettled matches

    if (onProgress) onProgress(i, total, match.stage);

    const res = await settleMatch(match, adminUserId);
    matchesSimulated++;
    totalPredictionsSettled += res.winnerPredictionsSettled + res.scorePredictionsSettled;
  }

  return {
    matchesSimulated,
    totalPredictionsSettled,
    totalBracketsScored: 0,
    finalRevealTriggered: false,
    durationMs: Date.now() - start
  };
}
