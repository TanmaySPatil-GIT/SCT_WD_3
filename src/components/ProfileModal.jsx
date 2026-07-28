import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Shield,
  Trophy,
  Flame,
  Swords,
  Check,
  Save,
  Loader2,
  AlertTriangle,
  Bot,
  Zap,
  Lock,
  Palette,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  getAvatarPreset,
  updatePlayerProfile,
  ensurePlayerProfile,
} from '../logic/profileManager';
import {
  MARK_THEMES,
  getSelectedMarkThemeId,
  setSelectedMarkThemeId,
} from '../logic/markThemes';

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  isGuest,
  onProfileUpdated,
  onMarkThemeChanged,
}) {
  const [profileData, setProfileData] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('cyber_cyan');
  const [selectedThemeId, setSelectedThemeId] = useState(getSelectedMarkThemeId());
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Fetch or initialize profile on open
  useEffect(() => {
    if (isOpen && user && !isGuest) {
      setIsLoading(true);
      setStatusMessage('');
      ensurePlayerProfile(user)
        .then((data) => {
          if (data) {
            setProfileData(data);
            setDisplayName(data.displayName || user.displayName || '');
            setSelectedAvatarId(data.avatarId || 'cyber_cyan');
          }
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }
  }, [isOpen, user, isGuest]);

  if (!isOpen) return null;

  const handleSelectTheme = (theme) => {
    const unlocked = theme.isUnlocked(profileData);
    if (!unlocked) return;
    setSelectedThemeId(theme.id);
    setSelectedMarkThemeId(theme.id);
    if (onMarkThemeChanged) onMarkThemeChanged(theme.id);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || isGuest || !displayName.trim()) return;

    setIsSaving(true);
    setStatusMessage('');

    const success = await updatePlayerProfile(user.uid, {
      displayName: displayName.trim(),
      avatarId: selectedAvatarId,
    });

    setIsSaving(false);
    if (success) {
      setStatusMessage('Profile updated successfully!');
      if (onProfileUpdated) onProfileUpdated();
      setTimeout(() => onClose(), 800);
    } else {
      setStatusMessage('Failed to update profile. Please try again.');
    }
  };

  const currentPreset = getAvatarPreset(selectedAvatarId);

  const getPresetIcon = (id) => {
    switch (id) {
      case 'cyber_cyan':
        return <Shield className="w-5 h-5 text-[#00E5FF]" />;
      case 'coral_swords':
        return <Swords className="w-5 h-5 text-[#FF5D5D]" />;
      case 'gold_crown':
        return <Trophy className="w-5 h-5 text-[#FFB84D]" />;
      case 'purple_bot':
        return <Bot className="w-5 h-5 text-purple-400" />;
      case 'emerald_flame':
        return <Flame className="w-5 h-5 text-emerald-400" />;
      case 'amber_bolt':
        return <Zap className="w-5 h-5 text-yellow-400" />;
      default:
        return <User className="w-5 h-5 text-[#00E5FF]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-pop-in">
      <div className="relative w-full max-w-md rounded-3xl glass-panel p-6 sm:p-8 border border-slate-700/80 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full glass-button text-slate-400 hover:text-white z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {isGuest ? (
          /* Guest Profile Notice */
          <div className="text-center py-4">
            <div className="p-4 rounded-3xl bg-amber-500/10 border border-amber-400/30 text-amber-400 inline-flex mb-4 glow-gold">
              <Shield className="w-10 h-10" />
            </div>
            <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100 mb-2">
              GUEST PLAYER ACCOUNT
            </h2>
            <p className="text-xs font-body text-slate-300 mb-6 leading-relaxed px-2">
              You are currently playing as a Guest. Your scoreboards and win streaks remain active for this session, but stats will not be saved permanently on the Global Leaderboard.
            </p>
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-400 text-left mb-6 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Check className="w-4 h-4" /> <span>Play Vs Friend & Vs Computer</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Check className="w-4 h-4" /> <span>Matchmake in Play Online</span>
              </div>
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <AlertTriangle className="w-4 h-4" /> <span>Permanent profile stats disabled</span>
              </div>
            </div>
            <p className="text-xs font-mono text-amber-300/90 mb-4">
              Sign up or sign in to save your stats and claim your rank!
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-600 text-slate-950 font-mono font-bold text-xs tracking-wider"
            >
              GOT IT
            </button>
          </div>
        ) : isLoading ? (
          /* Loading State */
          <div className="py-12 text-center flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-[#00E5FF] animate-spin" />
            <span className="font-mono text-xs text-slate-400">LOADING PROFILE DATA...</span>
          </div>
        ) : (
          /* Signed-in User Profile Form & All-Time Stats */
          <form onSubmit={handleSave} className="space-y-6">
            {/* Header Avatar & Name Display */}
            <div className="text-center">
              <div className="relative inline-block mb-3">
                <div
                  className={`w-20 h-20 rounded-3xl flex items-center justify-center border-2 shadow-xl ${currentPreset.bgClass}`}
                >
                  <div className="scale-125">{getPresetIcon(selectedAvatarId)}</div>
                </div>
              </div>
              <h2 className="font-display font-extrabold text-2xl tracking-wider text-slate-100">
                PLAYER PROFILE
              </h2>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                {user.email || 'AUTHENTICATED PLAYER'}
              </p>
            </div>

            {statusMessage && (
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono text-center">
                {statusMessage}
              </div>
            )}

            {/* Edit Display Name */}
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5 uppercase">
                DISPLAY NAME
              </label>
              <input
                type="text"
                required
                maxLength={20}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter display name"
                className="w-full bg-slate-900/80 border border-slate-800 focus:border-[#00E5FF] text-slate-100 placeholder-slate-600 rounded-xl px-4 py-2.5 text-sm font-body outline-none transition-colors"
              />
            </div>

            {/* Avatar Preset Grid */}
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 mb-2 uppercase">
                CHOOSE AVATAR PRESET
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedAvatarId(preset.id)}
                    className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                      selectedAvatarId === preset.id
                        ? `${preset.bgClass} scale-[1.05] shadow-lg`
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {getPresetIcon(preset.id)}
                    <span className="text-[10px] font-mono font-bold truncate max-w-full">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Unlockable Cosmetic Mark Themes */}
            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 mb-2 uppercase flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[#00E5FF]" />
                <span>MARK THEME UNLOCKS</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {MARK_THEMES.map((theme) => {
                  const unlocked = theme.isUnlocked(profileData);
                  const selected = selectedThemeId === theme.id;

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleSelectTheme(theme)}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        selected
                          ? 'bg-cyan-950/60 border-[#00E5FF] text-cyan-300 glow-cyan'
                          : unlocked
                          ? 'bg-slate-900/60 border-slate-800 text-slate-200 hover:border-slate-700'
                          : 'bg-slate-950/40 border-slate-900 text-slate-600 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display font-bold text-sm">
                          {theme.xMark} / {theme.oMark}
                        </span>
                        {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-500" />}
                      </div>
                      <div>
                        <div className="text-[11px] font-bold font-mono text-slate-300">
                          {theme.label}
                        </div>
                        <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                          {unlocked ? theme.description : theme.unlockRequirement}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* All-Time Stats Display Grid */}
            <div className="pt-2">
              <label className="block text-xs font-mono font-bold text-slate-300 mb-2 uppercase">
                ALL-TIME CAREER STATS
              </label>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">GAMES</div>
                  <div className="text-xl font-mono font-black text-slate-100 mt-0.5">
                    {profileData?.totalGames || 0}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-cyan-950/30 border border-cyan-500/30">
                  <div className="text-[10px] font-mono text-[#00E5FF] uppercase">WINS</div>
                  <div className="text-xl font-mono font-black text-[#00E5FF] mt-0.5">
                    {profileData?.totalWins || 0}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-rose-950/30 border border-rose-500/30">
                  <div className="text-[10px] font-mono text-[#FF5D5D] uppercase">LOSSES</div>
                  <div className="text-xl font-mono font-black text-[#FF5D5D] mt-0.5">
                    {profileData?.totalLosses || 0}
                  </div>
                </div>
              </div>

              {/* Best Streak Banner */}
              <div className="mt-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/40 flex items-center justify-between text-amber-300 font-mono text-xs">
                <div className="flex items-center gap-2 font-bold">
                  <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>ALL-TIME BEST STREAK</span>
                </div>
                <div className="text-lg font-black text-amber-400">
                  {profileData?.bestStreak || 0} WINS
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={isSaving || !displayName.trim()}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-cyan-600 text-slate-950 font-mono font-bold text-xs tracking-wider flex items-center justify-center gap-2 hover:brightness-110 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {isSaving ? (
                <span>SAVING CHANGES...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>SAVE PROFILE</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
