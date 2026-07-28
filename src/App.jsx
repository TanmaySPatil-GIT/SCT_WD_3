import React, { useState, useEffect } from 'react';
import { useTicTacToe } from './hooks/useTicTacToe';
import { useOnlineTicTacToe } from './hooks/useOnlineTicTacToe';
import { useAuth } from './hooks/useAuth';
import BackgroundEnhancer from './components/BackgroundEnhancer';
import AuthScreen from './components/AuthScreen';
import ModeSelector from './components/ModeSelector';
import SearchingMatch from './components/SearchingMatch';
import StatusHeader from './components/StatusHeader';
import ScoreBoard from './components/ScoreBoard';
import GameBoard from './components/GameBoard';
import Controls from './components/Controls';
import EmotePicker from './components/EmotePicker';
import ResultCardModal from './components/ResultCardModal';
import ProfileModal from './components/ProfileModal';
import LeaderboardModal from './components/LeaderboardModal';
import PlayOnlineModal from './components/PlayOnlineModal';
import DailyChallengeModal from './components/DailyChallengeModal';
import MoveReplayModal from './components/MoveReplayModal';
import SpectatorModal from './components/SpectatorModal';
import { ensurePlayerProfile } from './logic/profileManager';
import { getSelectedMarkThemeId } from './logic/markThemes';
import { triggerWinConfetti } from './logic/confettiManager';
import { isSoundMuted, toggleSoundMute } from './logic/soundManager';
import {
  Users,
  Bot,
  Globe,
  Gamepad2,
  Volume2,
  VolumeX,
  Sparkles,
  LogOut,
  User,
  Shield,
  Loader2,
  Trophy,
  Download,
  WifiOff,
} from 'lucide-react';

export default function App() {
  const auth = useAuth();
  const localEngine = useTicTacToe();
  const onlineEngine = useOnlineTicTacToe();
  const [muted, setMuted] = useState(isSoundMuted());
  const [isResultModalOpen, setIsResultModalOpen] = useState(true);

  // Connectivity & PWA install states
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);

  // Modal visibility states
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isLeaderboardModalOpen, setIsLeaderboardModalOpen] = useState(false);
  const [isPlayOnlineModalOpen, setIsPlayOnlineModalOpen] = useState(false);
  const [isDailyChallengeModalOpen, setIsDailyChallengeModalOpen] = useState(false);
  const [isReplayModalOpen, setIsReplayModalOpen] = useState(false);
  const [isSpectatorModalOpen, setIsSpectatorModalOpen] = useState(false);
  const [spectatorRoomId, setSpectatorRoomId] = useState(null);

  // Selected cosmetic mark theme
  const [markTheme, setMarkTheme] = useState(getSelectedMarkThemeId());

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Listen for PWA beforeinstallprompt event
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  // Ensure player profile document exists on initial sign-in
  useEffect(() => {
    if (auth.user && !auth.isGuest) {
      ensurePlayerProfile(auth.user);
    }
  }, [auth.user, auth.isGuest]);

  // Trigger win confetti on game win (Local & AI mode)
  useEffect(() => {
    if (localEngine.gameStatus === 'win' || localEngine.matchWinner) {
      const activeStreak =
        localEngine.userSymbol === 'X'
          ? localEngine.streaks.xStreak
          : localEngine.streaks.oStreak;
      triggerWinConfetti(activeStreak || 1);
    }
  }, [localEngine.gameStatus, localEngine.matchWinner]);

  // Trigger win confetti on game win (Online mode)
  useEffect(() => {
    if (
      onlineEngine.gameRoom?.status === 'win' &&
      onlineEngine.gameRoom.winnerInfo?.winner === onlineEngine.mySymbol
    ) {
      const activeStreak =
        onlineEngine.mySymbol === 'X'
          ? onlineEngine.streaks.xStreak
          : onlineEngine.streaks.oStreak;
      triggerWinConfetti(activeStreak || 1);
    }
  }, [
    onlineEngine.gameRoom?.status,
    onlineEngine.gameRoom?.winnerInfo,
    onlineEngine.mySymbol,
  ]);

  const handleToggleSound = () => {
    const nextMuted = toggleSoundMute();
    setMuted(nextMuted);
  };

  const handleSelectMode = (
    mode,
    symbol = 'X',
    timedMode = false,
    aiDifficulty = 'hard',
    matchFormat = 'single',
    boardSize = 3
  ) => {
    setIsResultModalOpen(true);
    if (mode === 'online') {
      if (isOffline) return; // Prevent offline attempts
      setIsPlayOnlineModalOpen(true);
    } else {
      onlineEngine.leaveGame();
      localEngine.selectMode(mode, symbol, timedMode, aiDifficulty, matchFormat, boardSize);
    }
  };

  const handleLeaveOnline = () => {
    onlineEngine.leaveGame();
    localEngine.changeMode();
  };

  const handleSignOut = async () => {
    if (localEngine.gameMode === 'online') {
      onlineEngine.leaveGame();
    }
    localEngine.changeMode();
    await auth.logout();
  };

  const isOnlineMode = localEngine.gameMode === 'online';

  // Active turn symbol calculation for online game room
  const currentOnlineTurnSymbol = onlineEngine.gameRoom
    ? onlineEngine.gameRoom.turn === onlineEngine.gameRoom.playerX
      ? 'X'
      : 'O'
    : 'X';

  const isOnlineGameOver =
    onlineEngine.gameRoom?.status && onlineEngine.gameRoom.status !== 'in_progress';
  const isLocalGameOver =
    (localEngine.gameStatus && localEngine.gameStatus !== 'in_progress') ||
    Boolean(localEngine.matchWinner);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 select-none relative overflow-x-hidden">
      {/* Ambient Visual Background Enhancer */}
      <BackgroundEnhancer />

      {/* Loading Spinner during initial Auth resolution */}
      {auth.isAuthLoading ? (
        <div className="z-50 flex flex-col items-center gap-3 p-6 rounded-2xl glass-panel text-slate-300 animate-pop-in">
          <Loader2 className="w-8 h-8 text-[#00E5FF] animate-spin" />
          <span className="font-mono text-xs tracking-wider">LOADING ARENA DATA...</span>
        </div>
      ) : !auth.user ? (
        /* Gated Authentication Screen (First view for unauthenticated users) */
        <AuthScreen
          authError={auth.authError}
          onSignInWithEmail={auth.signInWithEmail}
          onSignUpWithEmail={auth.signUpWithEmail}
          onSignInWithGoogle={auth.signInWithGoogle}
          onSignInAsGuest={auth.signInAsGuest}
          onClearError={auth.clearAuthError}
        />
      ) : (
        /* Main Authenticated Application View */
        <>
          {/* Top Header Bar with User Profile, PWA Install, Sign Out, Leaderboard & Sound Toggle */}
          <header className="fixed top-4 left-4 right-4 max-w-4xl mx-auto flex items-center justify-between z-40 pointer-events-auto">
            {/* Branding Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl glass-panel text-xs font-mono font-bold text-slate-300 border border-slate-800">
              <Sparkles className="w-4 h-4 text-[#FFB84D]" />
              <span className="tracking-wider hidden sm:inline">DUEL ARENA v2.0</span>
              <span className="tracking-wider sm:hidden">DUEL ARENA</span>
              {isOffline && (
                <span className="ml-1 text-[10px] text-rose-400 font-mono flex items-center gap-1">
                  <WifiOff className="w-3 h-3" /> OFFLINE
                </span>
              )}
            </div>

            {/* User Info & Controls */}
            <div className="flex items-center gap-2">
              {/* PWA Install App Button (if install prompt is available) */}
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="px-3 py-1.5 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-[#00E5FF] text-[#00E5FF] font-mono font-bold text-xs flex items-center gap-1.5 shadow-lg glow-cyan"
                  title="Install Duel Arena App"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">INSTALL APP</span>
                </button>
              )}

              {/* Clickable User Profile Badge */}
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-2xl glass-button text-xs font-mono font-semibold text-slate-200 border border-slate-800 hover:border-slate-700 active:scale-95 transition-all"
                title="View Profile Stats, Avatars & Mark Themes"
              >
                {auth.isGuest ? (
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <User className="w-3.5 h-3.5 text-[#00E5FF]" />
                )}
                <span className="truncate max-w-[90px] sm:max-w-[150px] font-bold">
                  {auth.displayName}
                </span>
                {auth.isGuest && (
                  <span className="text-[10px] text-amber-400/80 font-mono hidden sm:inline">
                    (GUEST)
                  </span>
                )}
              </button>

              {/* Leaderboard Header Icon */}
              <button
                type="button"
                onClick={() => setIsLeaderboardModalOpen(true)}
                className="p-2 rounded-2xl glass-button text-amber-300 hover:text-amber-200 flex items-center justify-center glow-gold"
                title="Global Leaderboard"
              >
                <Trophy className="w-4 h-4 text-[#FFB84D]" />
              </button>

              {/* Sign Out Button */}
              <button
                type="button"
                onClick={handleSignOut}
                className="p-2 rounded-2xl glass-button text-slate-400 hover:text-rose-400 flex items-center justify-center gap-1.5 text-xs font-mono"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">SIGN OUT</span>
              </button>

              {/* Mute Sound Button */}
              <button
                type="button"
                onClick={handleToggleSound}
                className="p-2.5 rounded-2xl glass-button text-slate-300 hover:text-white flex items-center justify-center gap-2 text-xs font-mono"
                title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
              >
                {muted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-slate-400" />
                    <span className="hidden lg:inline">MUTED</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-[#00E5FF] animate-pulse" />
                    <span className="hidden lg:inline">SOUND ON</span>
                  </>
                )}
              </button>
            </div>
          </header>

          <div className="pt-16 w-full z-10 relative">
            {/* Offline Fallback Banner if attempting online while disconnected */}
            {isOffline && localEngine.gameMode === 'online' ? (
              <div className="w-full max-w-md mx-auto p-6 rounded-3xl glass-panel text-center animate-shake border border-rose-500/40">
                <WifiOff className="w-10 h-10 text-rose-400 mx-auto mb-3" />
                <h3 className="font-display font-extrabold text-2xl text-rose-300 mb-2">
                  YOU ARE OFFLINE
                </h3>
                <p className="text-xs font-mono text-slate-300 mb-6 leading-relaxed">
                  Online play is currently unavailable because you are disconnected from the internet. Local 2-Player, Vs Computer, and Daily Challenge modes remain fully playable offline!
                </p>
                <button
                  type="button"
                  onClick={handleLeaveOnline}
                  className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono font-bold text-xs uppercase"
                >
                  RETURN TO MODE SELECTION
                </button>
              </div>
            ) : !localEngine.gameMode ? (
              /* Landing Mode Selector Screen */
              <ModeSelector
                onSelectMode={handleSelectMode}
                onOpenLeaderboard={() => setIsLeaderboardModalOpen(true)}
                onOpenDailyChallenge={() => setIsDailyChallengeModalOpen(true)}
                onOpenPlayOnlineOptions={(timedMode) => {
                  if (isOffline) return;
                  localEngine.selectMode('online', 'X', timedMode);
                  setIsPlayOnlineModalOpen(true);
                }}
              />
            ) : isOnlineMode ? (
              /* Online Mode Views */
              onlineEngine.searchState === 'searching' ? (
                <SearchingMatch onCancel={handleLeaveOnline} />
              ) : onlineEngine.searchState === 'waiting_friend' ? (
                /* Friend Room Waiting Screen */
                <SearchingMatch
                  onCancel={handleLeaveOnline}
                  customMessage={`Private Room: ${onlineEngine.createdRoomCode || ''}`}
                />
              ) : onlineEngine.searchState === 'error' ? (
                <SearchingMatch
                  error={onlineEngine.matchError}
                  onCancel={handleLeaveOnline}
                  onRetry={() => onlineEngine.startMatchmaking(localEngine.isTimedMode, auth.displayName)}
                />
              ) : onlineEngine.gameRoom ? (
                /* Active Online Game Room View */
                <div className="w-full max-w-lg mx-auto flex flex-col items-center animate-pop-in">
                  {/* Header & Mode Badge */}
                  <div className="w-full max-w-md flex items-center justify-between mb-4 px-2">
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="w-6 h-6 text-[#00E5FF]" />
                      <span className="font-display font-extrabold text-2xl tracking-wider text-slate-100">
                        DUEL ARENA
                      </span>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel text-xs font-mono font-semibold text-emerald-300 border border-emerald-500/30">
                      <Globe className="w-3.5 h-3.5 text-emerald-400" />
                      <span>
                        {onlineEngine.isFriendRoom ? `ROOM ${onlineEngine.gameRoom.id}` : 'ONLINE'}{' '}
                        (YOU: {onlineEngine.mySymbol})
                      </span>
                    </div>
                  </div>

                  {/* Status Banner */}
                  <StatusHeader
                    turn={currentOnlineTurnSymbol}
                    gameStatus={onlineEngine.gameRoom.status}
                    winnerInfo={onlineEngine.gameRoom.winnerInfo}
                    isAiThinking={false}
                    gameMode="online"
                    mySymbol={onlineEngine.mySymbol}
                    isMyTurn={onlineEngine.isMyTurn}
                    opponentDisconnected={onlineEngine.opponentDisconnected}
                    myRematchRequested={onlineEngine.myRematchRequested}
                  />

                  {/* Scoreboard & Streaks */}
                  <ScoreBoard
                    scores={onlineEngine.scores}
                    gameMode="online"
                    mySymbol={onlineEngine.mySymbol}
                    playerXName={onlineEngine.gameRoom.playerXName}
                    playerOName={onlineEngine.gameRoom.playerOName}
                    turn={currentOnlineTurnSymbol}
                    gameStatus={onlineEngine.gameRoom.status}
                    xStreak={onlineEngine.streaks.xStreak}
                    oStreak={onlineEngine.streaks.oStreak}
                    isTimedMode={onlineEngine.isTimedMode}
                    moveTimeLeft={onlineEngine.moveTimeLeft}
                  />

                  {/* Quick Emotes Bar */}
                  <EmotePicker
                    onSendEmote={onlineEngine.handleSendEmote}
                    activeEmote={onlineEngine.gameRoom.latestEmote}
                    isDisabled={onlineEngine.gameRoom.status !== 'in_progress'}
                  />

                  {/* 3x3 Game Board */}
                  <GameBoard
                    board={onlineEngine.gameRoom.board}
                    onCellClick={onlineEngine.handleCellClick}
                    winnerInfo={onlineEngine.gameRoom.winnerInfo}
                    gameStatus={onlineEngine.gameRoom.status}
                    isAiThinking={!onlineEngine.isMyTurn && onlineEngine.gameRoom.status === 'in_progress'}
                    turn={currentOnlineTurnSymbol}
                    boardSize={3}
                    markTheme={markTheme}
                  />

                  {/* Game Controls */}
                  <Controls
                    gameMode="online"
                    gameStatus={onlineEngine.gameRoom.status}
                    onChangeMode={handleLeaveOnline}
                    onResetScores={onlineEngine.resetScores}
                    onRequestRematch={onlineEngine.handleRequestRematch}
                    onFindNewOpponent={() => onlineEngine.startMatchmaking(localEngine.isTimedMode, auth.displayName)}
                    myRematchRequested={onlineEngine.myRematchRequested}
                  />

                  {/* Post-Game Export Result Card Modal */}
                  <ResultCardModal
                    isOpen={isOnlineGameOver && isResultModalOpen}
                    onClose={() => setIsResultModalOpen(false)}
                    gameStatus={onlineEngine.gameRoom.status}
                    winnerInfo={onlineEngine.gameRoom.winnerInfo}
                    mySymbol={onlineEngine.mySymbol}
                    gameMode="online"
                    board={onlineEngine.gameRoom.board}
                    streak={onlineEngine.mySymbol === 'X' ? onlineEngine.streaks.xStreak : onlineEngine.streaks.oStreak}
                    onPlayAgain={onlineEngine.handleRequestRematch}
                    myRematchRequested={onlineEngine.myRematchRequested}
                  />
                </div>
              ) : (
                <SearchingMatch onCancel={handleLeaveOnline} />
              )
            ) : (
              /* Active Local / AI Game View */
              <div className="w-full max-w-lg mx-auto flex flex-col items-center animate-pop-in">
                {/* Header & Mode Badge */}
                <div className="w-full max-w-md flex items-center justify-between mb-4 px-2">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-6 h-6 text-[#00E5FF]" />
                    <span className="font-display font-extrabold text-2xl tracking-wider text-slate-100">
                      DUEL ARENA
                    </span>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel text-xs font-mono font-semibold text-slate-300">
                    {localEngine.gameMode === 'pvp' ? (
                      <>
                        <Users className="w-3.5 h-3.5 text-[#00E5FF]" />
                        <span>LOCAL ({localEngine.boardSize}x{localEngine.boardSize})</span>
                      </>
                    ) : (
                      <>
                        <Bot className="w-3.5 h-3.5 text-purple-400" />
                        <span className="uppercase">
                          VS AI ({localEngine.boardSize}x{localEngine.boardSize})
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Status Banner */}
                <StatusHeader
                  turn={localEngine.turn}
                  gameStatus={localEngine.gameStatus}
                  winnerInfo={localEngine.winnerInfo}
                  isAiThinking={localEngine.isAiThinking}
                  gameMode={localEngine.gameMode}
                  userSymbol={localEngine.userSymbol}
                  aiDifficulty={localEngine.aiDifficulty}
                  matchWinner={localEngine.matchWinner}
                />

                {/* Scoreboard & Streaks & Best-of Match tracker */}
                <ScoreBoard
                  scores={localEngine.scores}
                  gameMode={localEngine.gameMode}
                  userSymbol={localEngine.userSymbol}
                  turn={localEngine.turn}
                  gameStatus={localEngine.gameStatus}
                  xStreak={localEngine.streaks.xStreak}
                  oStreak={localEngine.streaks.oStreak}
                  isTimedMode={localEngine.isTimedMode}
                  moveTimeLeft={localEngine.moveTimeLeft}
                  matchFormat={localEngine.matchFormat}
                  matchScores={localEngine.matchScores}
                  winsNeeded={localEngine.winsNeeded}
                  matchWinner={localEngine.matchWinner}
                />

                {/* NxN Game Board (3x3, 4x4, 5x5) */}
                <GameBoard
                  board={localEngine.board}
                  onCellClick={localEngine.handleCellClick}
                  winnerInfo={localEngine.winnerInfo}
                  gameStatus={localEngine.gameStatus}
                  isAiThinking={localEngine.isAiThinking}
                  turn={localEngine.turn}
                  boardSize={localEngine.boardSize}
                  markTheme={markTheme}
                />

                {/* Game Controls (with Undo button for pvp mode) */}
                <Controls
                  gameMode={localEngine.gameMode}
                  gameStatus={localEngine.gameStatus}
                  onRestart={() => {
                    setIsResultModalOpen(true);
                    localEngine.restartGame();
                  }}
                  onChangeMode={localEngine.changeMode}
                  onResetScores={localEngine.resetScores}
                  canUndo={localEngine.canUndo}
                  onUndo={localEngine.undoLastMove}
                />

                {/* Post-Game Export Result Card Modal */}
                <ResultCardModal
                  isOpen={isLocalGameOver && isResultModalOpen}
                  onClose={() => setIsResultModalOpen(false)}
                  gameStatus={localEngine.gameStatus}
                  winnerInfo={localEngine.winnerInfo}
                  mySymbol={localEngine.userSymbol}
                  gameMode={localEngine.gameMode}
                  board={localEngine.board}
                  streak={localEngine.userSymbol === 'X' ? localEngine.streaks.xStreak : localEngine.streaks.oStreak}
                  matchFormat={localEngine.matchFormat}
                  matchScores={localEngine.matchScores}
                  matchWinner={localEngine.matchWinner}
                  winsNeeded={localEngine.winsNeeded}
                  onWatchReplay={() => setIsReplayModalOpen(true)}
                  onPlayAgain={() => {
                    setIsResultModalOpen(true);
                    localEngine.restartGame();
                  }}
                />
              </div>
            )}
          </div>

          {/* User Profile Modal */}
          <ProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            user={auth.user}
            isGuest={auth.isGuest}
            onMarkThemeChanged={(newTheme) => setMarkTheme(newTheme)}
          />

          {/* Global Leaderboard Modal */}
          <LeaderboardModal
            isOpen={isLeaderboardModalOpen}
            onClose={() => setIsLeaderboardModalOpen(false)}
            currentUser={auth.user}
          />

          {/* Play Online (Quick Match / Private Friend Room) Modal */}
          <PlayOnlineModal
            isOpen={isPlayOnlineModalOpen}
            onClose={() => setIsPlayOnlineModalOpen(false)}
            onStartQuickMatch={() => {
              onlineEngine.startMatchmaking(localEngine.isTimedMode, auth.displayName);
            }}
            onCreateFriendRoom={() => {
              onlineEngine.createPrivateRoom(localEngine.isTimedMode, auth.displayName);
            }}
            onJoinFriendRoom={(code) => onlineEngine.joinPrivateRoom(code, auth.displayName)}
            createdRoomCode={onlineEngine.createdRoomCode}
            isWaitingFriend={onlineEngine.searchState === 'waiting_friend'}
          />

          {/* Daily Challenge Modal */}
          <DailyChallengeModal
            isOpen={isDailyChallengeModalOpen}
            onClose={() => setIsDailyChallengeModalOpen(false)}
            isGuest={auth.isGuest}
            markTheme={markTheme}
          />

          {/* Move History Replay Modal */}
          <MoveReplayModal
            isOpen={isReplayModalOpen}
            onClose={() => setIsReplayModalOpen(false)}
            moveSequence={localEngine.moveSequence}
            boardSize={localEngine.boardSize}
            markTheme={markTheme}
          />

          {/* Spectator Mode Modal */}
          <SpectatorModal
            isOpen={isSpectatorModalOpen}
            onClose={() => setIsSpectatorModalOpen(false)}
            gameId={spectatorRoomId}
            isFriendRoom={false}
            markTheme={markTheme}
          />
        </>
      )}
    </div>
  );
}
