import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, writeBatch, doc } from 'firebase/firestore';
import { calculateWinnerPredictionPayout, calculateScorePredictionPayout } from '@/utils/scoring';
import { MISSED_PREDICTION_PENALTY } from '@/utils/currency';
import { Match, MatchPrediction, ScorePrediction } from '@/types/match.types';
import { User, Transaction, Penalty } from '@/types/user.types';

export interface SettlementResult {
  matchId: string;
  winnerPredictionsSettled: number;
  scorePredictionsSettled: number;
  penaltiesIssued: number;
  totalRewardsDistributed: number;
  totalPenaltiesDeducted: number;
  errors: string[];
}

export async function settleMatch(
  match: Match,
  adminUserId: string
): Promise<SettlementResult> {
  const result: SettlementResult = {
    matchId: match.id,
    winnerPredictionsSettled: 0,
    scorePredictionsSettled: 0,
    penaltiesIssued: 0,
    totalRewardsDistributed: 0,
    totalPenaltiesDeducted: 0,
    errors: [],
  };

  if (match.homeScore === null || match.awayScore === null) {
    result.errors.push('Match scores are not available.');
    return result;
  }

  try {
    const batch = writeBatch(db);
    let operationCount = 0;
    const maxOperations = 450; // Keep under 500 limit
    const commitBatch = async () => {
      if (operationCount > 0) {
        await batch.commit();
        operationCount = 0;
      }
    };

    // 1. Fetch predictions
    const winnerPredsQuery = query(collection(db, 'matchPredictions'), where('matchId', '==', match.id), where('settled', '==', false));
    const scorePredsQuery = query(collection(db, 'scorePredictions'), where('matchId', '==', match.id), where('settled', '==', false));
    const [winnerPredsSnap, scorePredsSnap] = await Promise.all([getDocs(winnerPredsQuery), getDocs(scorePredsQuery)]);

    // Keep track of user balance updates
    const userBalanceUpdates: Record<string, number> = {};

    // 2. Settle Winner Predictions
    winnerPredsSnap.forEach((docSnap) => {
      const pred = docSnap.data() as MatchPrediction;
      const { won, payout, profit } = calculateWinnerPredictionPayout(pred, match.homeScore!, match.awayScore!);
      
      batch.update(docSnap.ref, { settled: true, won, payout });
      operationCount++;

      if (payout > 0) {
        userBalanceUpdates[pred.userId] = (userBalanceUpdates[pred.userId] || 0) + payout;
        result.totalRewardsDistributed += payout;
        
        const txRef = doc(collection(db, 'transactions'));
        batch.set(txRef, {
          userId: pred.userId,
          type: 'WIN',
          amount: profit, // Net change
          description: `Won winner prediction for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
          matchId: match.id,
          createdAt: new Date().toISOString()
        } as Transaction);
        operationCount++;
      } else {
        const txRef = doc(collection(db, 'transactions'));
        batch.set(txRef, {
          userId: pred.userId,
          type: 'LOSS',
          amount: -pred.stake, // Lost stake
          description: `Lost winner prediction for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
          matchId: match.id,
          createdAt: new Date().toISOString()
        } as Transaction);
        operationCount++;
      }
      result.winnerPredictionsSettled++;
    });

    // 3. Settle Score Predictions
    scorePredsSnap.forEach((docSnap) => {
      const pred = docSnap.data() as ScorePrediction;
      const { multiplier, payout, profit } = calculateScorePredictionPayout(pred, match.homeScore!, match.awayScore!);
      
      batch.update(docSnap.ref, { settled: true, multiplier, payout });
      operationCount++;

      if (payout > 0) {
        userBalanceUpdates[pred.userId] = (userBalanceUpdates[pred.userId] || 0) + payout;
        result.totalRewardsDistributed += payout;
        
        const txRef = doc(collection(db, 'transactions'));
        batch.set(txRef, {
          userId: pred.userId,
          type: 'WIN',
          amount: profit, // Net change
          description: `Won score prediction (${multiplier}x) for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
          matchId: match.id,
          createdAt: new Date().toISOString()
        } as Transaction);
        operationCount++;
      } else {
        const txRef = doc(collection(db, 'transactions'));
        batch.set(txRef, {
          userId: pred.userId,
          type: 'LOSS',
          amount: -pred.stake,
          description: `Lost score prediction for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
          matchId: match.id,
          createdAt: new Date().toISOString()
        } as Transaction);
        operationCount++;
      }
      result.scorePredictionsSettled++;
    });

    // 4. Find non-participants for penalties
    const allUsersSnap = await getDocs(collection(db, 'users'));
    const allUsers: User[] = [];
    allUsersSnap.forEach(d => allUsers.push(d.data() as User));

    const participantIds = new Set([
      ...winnerPredsSnap.docs.map(d => (d.data() as MatchPrediction).userId),
      ...scorePredsSnap.docs.map(d => (d.data() as ScorePrediction).userId)
    ]);

    for (const u of allUsers) {
      if (!u.isAdmin && !participantIds.has(u.uid)) {
        userBalanceUpdates[u.uid] = (userBalanceUpdates[u.uid] || 0) - MISSED_PREDICTION_PENALTY;
        result.totalPenaltiesDeducted += MISSED_PREDICTION_PENALTY;
        result.penaltiesIssued++;

        const penRef = doc(collection(db, 'penalties'));
        batch.set(penRef, {
          userId: u.uid,
          matchId: match.id,
          matchDescription: `${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
          amount: MISSED_PREDICTION_PENALTY,
          applied: true,
          createdAt: new Date().toISOString()
        } as Penalty);
        operationCount++;

        const txRef = doc(collection(db, 'transactions'));
        batch.set(txRef, {
          userId: u.uid,
          type: 'PENALTY',
          amount: -MISSED_PREDICTION_PENALTY,
          description: `Missed prediction penalty for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`,
          matchId: match.id,
          createdAt: new Date().toISOString()
        } as Transaction);
        operationCount++;
      }
    }

    // 5. Apply balance updates
    for (const [uid, change] of Object.entries(userBalanceUpdates)) {
      if (change === 0) continue;
      const userRef = doc(db, 'users', uid);
      const userDoc = await allUsersSnap.docs.find(d => d.id === uid);
      if (userDoc) {
        const currentBalance = (userDoc.data() as User).balance || 0;
        batch.update(userRef, { balance: currentBalance + change });
        operationCount++;
      }

      if (operationCount > maxOperations) {
        await batch.commit();
        operationCount = 0;
      }
    }

    // 6. Mark match as settled
    batch.update(doc(db, 'matches', match.id), { settled: true });
    operationCount++;

    await commitBatch();

  } catch (error: any) {
    result.errors.push(error.message);
  }

  return result;
}
