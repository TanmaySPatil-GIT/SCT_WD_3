export const MARK_THEMES = [
  {
    id: 'classic',
    label: 'Classic Neon',
    xMark: 'X',
    oMark: 'O',
    type: 'svg',
    description: 'Default Cyan X & Coral O',
    colorX: '#00E5FF',
    colorO: '#FF5D5D',
    unlockRequirement: 'Unlocked by default',
    isUnlocked: () => true,
  },
  {
    id: 'hearts',
    label: 'Neon Hearts',
    xMark: '🩷',
    oMark: '🩵',
    type: 'emoji',
    description: 'Pink & Cyan Hearts',
    unlockRequirement: 'Reach a 3-Win Streak',
    isUnlocked: (stats, streak = 0) => (streak >= 3 || (stats?.bestStreak || 0) >= 3),
  },
  {
    id: 'stars',
    label: 'Cosmic Stars',
    xMark: '⭐',
    oMark: '🌟',
    type: 'emoji',
    description: 'Gold & Cyan Stars',
    unlockRequirement: 'Win 10 Total Games',
    isUnlocked: (stats) => (stats?.totalWins || 0) >= 10,
  },
  {
    id: 'skulls',
    label: 'Cyber Skulls',
    xMark: '💀',
    oMark: '👻',
    type: 'emoji',
    description: 'Skull & Ghost Icons',
    unlockRequirement: 'Win 25 Total Games',
    isUnlocked: (stats) => (stats?.totalWins || 0) >= 25,
  },
];

const STORAGE_KEY = 'duel_arena_mark_theme';

export function getSelectedMarkThemeId() {
  if (typeof window === 'undefined') return 'classic';
  return localStorage.getItem(STORAGE_KEY) || 'classic';
}

export function setSelectedMarkThemeId(themeId) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, themeId);
  }
}

export function getMarkTheme(themeId) {
  return MARK_THEMES.find((t) => t.id === themeId) || MARK_THEMES[0];
}
