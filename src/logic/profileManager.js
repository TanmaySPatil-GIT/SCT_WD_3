import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  getDocs,
  collection,
  query,
  orderBy,
  limit,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from '../config/firebase';

export const PLAYERS_COLLECTION = 'players';

// 6 Preset Avatars with distinct icon identifiers and color glows
export const AVATAR_PRESETS = [
  { id: 'cyber_cyan', label: 'Cyber Shield', color: '#00E5FF', bgClass: 'bg-cyan-500/20 border-[#00E5FF] text-[#00E5FF]' },
  { id: 'coral_swords', label: 'Coral Blade', color: '#FF5D5D', bgClass: 'bg-rose-500/20 border-[#FF5D5D] text-[#FF5D5D]' },
  { id: 'gold_crown', label: 'Gold Champion', color: '#FFB84D', bgClass: 'bg-amber-500/20 border-[#FFB84D] text-[#FFB84D]' },
  { id: 'purple_bot', label: 'Mecha Cyber', color: '#C084FC', bgClass: 'bg-purple-500/20 border-purple-400 text-purple-400' },
  { id: 'emerald_flame', label: 'Emerald Flame', color: '#34D399', bgClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-400' },
  { id: 'amber_bolt', label: 'Apex Bolt', color: '#FBBF24', bgClass: 'bg-yellow-500/20 border-yellow-400 text-yellow-400' },
];

/**
 * Helper to retrieve preset avatar config by ID.
 */
export function getAvatarPreset(avatarId) {
  return AVATAR_PRESETS.find((a) => a.id === avatarId) || AVATAR_PRESETS[0];
}

/**
 * Ensures a persistent player profile document exists in Firestore for signed-in users.
 * @param {object} user - Firebase Auth User object
 * @returns {Promise<object|null>} Profile data object
 */
export async function ensurePlayerProfile(user) {
  if (!user || user.isAnonymous) return null;

  try {
    const docRef = doc(db, PLAYERS_COLLECTION, user.uid);
    const snapshot = await getDoc(docRef);

    if (snapshot.exists()) {
      return snapshot.data();
    } else {
      const defaultName = user.displayName || user.email?.split('@')[0] || 'Player';
      const initialProfile = {
        uid: user.uid,
        displayName: defaultName,
        avatarId: 'cyber_cyan',
        totalGames: 0,
        totalWins: 0,
        totalLosses: 0,
        totalDraws: 0,
        bestStreak: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(docRef, initialProfile);
      return initialProfile;
    }
  } catch (err) {
    console.error("Error ensuring player profile:", err);
    return null;
  }
}

/**
 * Updates player profile display name and avatar preset.
 */
export async function updatePlayerProfile(uid, { displayName, avatarId }) {
  if (!uid) return false;
  try {
    const docRef = doc(db, PLAYERS_COLLECTION, uid);
    const updates = { updatedAt: serverTimestamp() };
    if (displayName !== undefined) updates.displayName = displayName.trim();
    if (avatarId !== undefined) updates.avatarId = avatarId;

    await updateDoc(docRef, updates);

    if (auth.currentUser && displayName) {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() });
    }
    return true;
  } catch (err) {
    console.error("Error updating player profile:", err);
    return false;
  }
}

/**
 * Records outcome of a completed game in the signed-in user's profile stats.
 * @param {object} user - Firebase user
 * @param {'win'|'loss'|'draw'} outcome - Game outcome
 * @param {number} currentStreak - Session streak achieved
 */
export async function recordGameResult(user, outcome, currentStreak = 0) {
  if (!user || user.isAnonymous) return;

  try {
    const docRef = doc(db, PLAYERS_COLLECTION, user.uid);
    const snapshot = await getDoc(docRef);

    if (!snapshot.exists()) {
      await ensurePlayerProfile(user);
    }

    const existingData = snapshot.data() || {};
    const existingBest = existingData.bestStreak || 0;
    const newBestStreak = Math.max(existingBest, currentStreak || 0);

    const updatePayload = {
      totalGames: increment(1),
      updatedAt: serverTimestamp(),
    };

    if (outcome === 'win') {
      updatePayload.totalWins = increment(1);
    } else if (outcome === 'loss') {
      updatePayload.totalLosses = increment(1);
    } else if (outcome === 'draw') {
      updatePayload.totalDraws = increment(1);
    }

    if (newBestStreak > existingBest) {
      updatePayload.bestStreak = newBestStreak;
    }

    await updateDoc(docRef, updatePayload);
  } catch (err) {
    console.warn("Failed to record game result stats:", err);
  }
}

/**
 * Fetches the Top 20 Global Leaderboard sorted by all-time best streak.
 * @returns {Promise<Array>} List of top player objects
 */
export async function fetchGlobalLeaderboard() {
  try {
    const playersRef = collection(db, PLAYERS_COLLECTION);
    const q = query(playersRef, orderBy('bestStreak', 'desc'), limit(20));
    const snapshot = await getDocs(q);

    const leaderboard = [];
    let rank = 1;
    snapshot.forEach((d) => {
      const data = d.data();
      leaderboard.push({
        id: d.id,
        rank: rank++,
        uid: data.uid,
        displayName: data.displayName || 'Anonymous Player',
        avatarId: data.avatarId || 'cyber_cyan',
        bestStreak: data.bestStreak || 0,
        totalWins: data.totalWins || 0,
        totalGames: data.totalGames || 0,
      });
    });

    return leaderboard;
  } catch (err) {
    console.error("Error fetching global leaderboard:", err);
    throw err;
  }
}
