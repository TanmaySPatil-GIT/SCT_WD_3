import { useState, useEffect, useRef, useCallback } from 'react';
import { ensureAnonymousAuth, auth } from '../config/firebase';
import { recordGameResult } from '../logic/profileManager';
import {
  joinMatchmakingQueue,
  createFriendRoom,
  joinFriendRoom,
  subscribeToOnlineGame,
  sendOnlineMove,
  updateHeartbeat,
  abandonOnlineGame,
  requestRematch,
  sendEmote as firestoreSendEmote,
} from '../logic/onlineManager';
import { checkWinner, checkDraw } from '../logic/ticTacToeEngine';
import { playClaimSound, playTimerTick } from '../logic/soundManager';

export function useOnlineTicTacToe() {
  const [authUserId, setAuthUserId] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const [searchState, setSearchState] = useState('idle'); // 'idle' | 'searching' | 'waiting_friend' | 'matched' | 'error'
  const [matchError, setMatchError] = useState(null);
  const [createdRoomCode, setCreatedRoomCode] = useState(null);
  const [isFriendRoom, setIsFriendRoom] = useState(false);

  const [gameRoom, setGameRoom] = useState(null);
  const [mySymbol, setMySymbol] = useState(null); // 'X' | 'O'

  const [scores, setScores] = useState({
    xWins: 0,
    oWins: 0,
    draws: 0,
  });

  const [streaks, setStreaks] = useState({
    xStreak: 0,
    oStreak: 0,
  });

  const [isTimedMode, setIsTimedMode] = useState(false);
  const [moveTimeLeft, setMoveTimeLeft] = useState(10);

  const [opponentDisconnected, setOpponentDisconnected] = useState(false);

  const cancelQueueRef = useRef(null);
  const unsubGameRef = useRef(null);
  const heartbeatIntervalRef = useRef(null);
  const disconnectCheckIntervalRef = useRef(null);
  const moveTimerRef = useRef(null);
  const lastScoredGameIdRef = useRef(null);
  const isFriendRoomRef = useRef(isFriendRoom);

  useEffect(() => {
    isFriendRoomRef.current = isFriendRoom;
  }, [isFriendRoom]);

  // Authenticate user anonymously on initial load
  useEffect(() => {
    let isMounted = true;
    ensureAnonymousAuth()
      .then((uid) => {
        if (isMounted) {
          setAuthUserId(uid);
          setIsAuthLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error("Auth error:", err);
          setAuthError(err.message || "Failed to authenticate with Firebase.");
          setIsAuthLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Cleanup subscriptions and timers on unmount
  const cleanupGameSession = useCallback(() => {
    if (cancelQueueRef.current) {
      cancelQueueRef.current();
      cancelQueueRef.current = null;
    }
    if (unsubGameRef.current) {
      unsubGameRef.current();
      unsubGameRef.current = null;
    }
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
      heartbeatIntervalRef.current = null;
    }
    if (disconnectCheckIntervalRef.current) {
      clearInterval(disconnectCheckIntervalRef.current);
      disconnectCheckIntervalRef.current = null;
    }
    if (moveTimerRef.current) {
      clearInterval(moveTimerRef.current);
      moveTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupGameSession();
    };
  }, [cleanupGameSession]);

  /**
   * Internal helper to attach to active game room
   */
  const attachToGameRoom = useCallback(
    (gameId, symbol, isFriend = false) => {
      setIsFriendRoom(isFriend);
      isFriendRoomRef.current = isFriend;
      setMySymbol(symbol);
      setSearchState('matched');
      setMatchError(null);

      // Subscribe to live room updates
      unsubGameRef.current = subscribeToOnlineGame(
        gameId,
        (updatedRoom) => {
          setGameRoom(updatedRoom);

          // Handle score & win streak updating for finished game state
          if (
            updatedRoom.status !== 'in_progress' &&
            lastScoredGameIdRef.current !== `${updatedRoom.id}_${updatedRoom.updatedAt?.seconds || Date.now()}`
          ) {
            if (updatedRoom.status === 'win' && updatedRoom.winnerInfo?.winner) {
              const winner = updatedRoom.winnerInfo.winner;
              setScores((prev) => ({
                ...prev,
                xWins: winner === 'X' ? prev.xWins + 1 : prev.xWins,
                oWins: winner === 'O' ? prev.oWins + 1 : prev.oWins,
              }));
              setStreaks((prev) => {
                const nextX = winner === 'X' ? prev.xStreak + 1 : 0;
                const nextO = winner === 'O' ? prev.oStreak + 1 : 0;

                if (auth.currentUser && !auth.currentUser.isAnonymous) {
                  const outcome = winner === symbol ? 'win' : 'loss';
                  const streakCount = winner === symbol ? (symbol === 'X' ? nextX : nextO) : 0;
                  recordGameResult(auth.currentUser, outcome, streakCount);
                }

                return { xStreak: nextX, oStreak: nextO };
              });
            } else if (updatedRoom.status === 'draw') {
              setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
              if (auth.currentUser && !auth.currentUser.isAnonymous) {
                recordGameResult(auth.currentUser, 'draw', 0);
              }
            }
            lastScoredGameIdRef.current = `${updatedRoom.id}_${updatedRoom.updatedAt?.seconds || Date.now()}`;
          }
        },
        (err) => {
          console.error("Room listener error:", err);
          setMatchError("Connection error while syncing game room.");
        },
        isFriend
      );

      // Start periodic heartbeats (every 3s)
      const isPlayerX = symbol === 'X';
      heartbeatIntervalRef.current = setInterval(() => {
        updateHeartbeat(gameId, isPlayerX, isFriend);
      }, 3000);

      // Monitor opponent disconnects (every 4s, 15s inactivity threshold)
      disconnectCheckIntervalRef.current = setInterval(() => {
        setGameRoom((latestRoom) => {
          if (latestRoom && latestRoom.status === 'in_progress') {
            const opponentLastActive = isPlayerX ? latestRoom.lastActiveO : latestRoom.lastActiveX;
            if (opponentLastActive && Date.now() - opponentLastActive > 15000) {
              setOpponentDisconnected(true);
            } else {
              setOpponentDisconnected(false);
            }
          }
          return latestRoom;
        });
      }, 4000);
    },
    []
  );

  /**
   * Starts Quick Match random matchmaking
   */
  const startMatchmaking = useCallback(
    async (timedMode = false, userDisplayName = 'Guest') => {
      cleanupGameSession();
      setSearchState('searching');
      setMatchError(null);
      setGameRoom(null);
      setMySymbol(null);
      setOpponentDisconnected(false);
      setIsTimedMode(timedMode);
      setCreatedRoomCode(null);
      setIsFriendRoom(false);

      let uid = authUserId;
      if (!uid) {
        try {
          uid = await ensureAnonymousAuth();
          setAuthUserId(uid);
        } catch (_e) {
          setMatchError("Failed to sign in for online play.");
          setSearchState('error');
          return;
        }
      }

      const cancelFn = await joinMatchmakingQueue(
        uid,
        userDisplayName,
        ({ gameId, mySymbol: symbol }) => {
          attachToGameRoom(gameId, symbol, false);
        },
        (err) => {
          console.error("Matchmaking error callback:", err);
          setMatchError("Matchmaking failed. Please try again.");
          setSearchState('error');
        }
      );

      cancelQueueRef.current = cancelFn;
    },
    [authUserId, cleanupGameSession, attachToGameRoom]
  );

  /**
   * Creates a private friend room with a 5-character shareable code
   */
  const createPrivateRoom = useCallback(
    async (timedMode = false, userDisplayName = 'Guest') => {
      cleanupGameSession();
      setSearchState('waiting_friend');
      setMatchError(null);
      setGameRoom(null);
      setMySymbol(null);
      setOpponentDisconnected(false);
      setIsTimedMode(timedMode);
      setIsFriendRoom(true);

      let uid = authUserId;
      if (!uid) {
        try {
          uid = await ensureAnonymousAuth();
          setAuthUserId(uid);
        } catch (_e) {
          setMatchError("Failed to sign in for online play.");
          setSearchState('error');
          return;
        }
      }

      const result = await createFriendRoom(
        uid,
        userDisplayName,
        ({ gameId, mySymbol: symbol }) => {
          attachToGameRoom(gameId, symbol, true);
        },
        (err) => {
          console.error("Create friend room error:", err);
          setMatchError("Failed to create friend room.");
          setSearchState('error');
        }
      );

      if (result) {
        setCreatedRoomCode(result.roomCode);
        cancelQueueRef.current = result.cancel;
      }
    },
    [authUserId, cleanupGameSession, attachToGameRoom]
  );

  /**
   * Joins a private friend room using a 5-character room code
   */
  const joinPrivateRoom = useCallback(
    async (roomCode, userDisplayName = 'Guest') => {
      cleanupGameSession();
      setMatchError(null);

      let uid = authUserId;
      if (!uid) {
        try {
          uid = await ensureAnonymousAuth();
          setAuthUserId(uid);
        } catch (_e) {
          setMatchError("Failed to sign in for online play.");
          setSearchState('error');
          return { success: false, error: 'Authentication failed.' };
        }
      }

      const result = await joinFriendRoom(uid, userDisplayName, roomCode);
      if (result.success) {
        attachToGameRoom(result.gameId, result.mySymbol, true);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    },
    [authUserId, cleanupGameSession, attachToGameRoom]
  );

  /**
   * Sends user move in online game
   */
  const handleCellClick = useCallback(
    async (index) => {
      if (!gameRoom || gameRoom.status !== 'in_progress') return;
      const isMyTurn =
        (mySymbol === 'X' && gameRoom.turn === gameRoom.playerX) ||
        (mySymbol === 'O' && gameRoom.turn === gameRoom.playerO);

      if (!isMyTurn || gameRoom.board[index] !== null) return;

      playClaimSound(mySymbol);

      const newBoard = [...gameRoom.board];
      newBoard[index] = mySymbol;

      const winInfo = checkWinner(newBoard, 3, 3);
      const isDrawGame = checkDraw(newBoard, 3, 3);

      let nextStatus = 'in_progress';
      let winnerInfo = null;

      if (winInfo) {
        nextStatus = 'win';
        winnerInfo = winInfo;
      } else if (isDrawGame) {
        nextStatus = 'draw';
      }

      const nextTurn = gameRoom.turn === gameRoom.playerX ? gameRoom.playerO : gameRoom.playerX;

      try {
        await sendOnlineMove(
          gameRoom.id,
          newBoard,
          nextTurn,
          nextStatus,
          winnerInfo,
          isFriendRoomRef.current
        );
      } catch (err) {
        console.error("Move error:", err);
      }
    },
    [gameRoom, mySymbol]
  );

  /**
   * Sends quick emote to opponent
   */
  const handleSendEmote = useCallback(
    async (emoteText) => {
      if (!gameRoom || !mySymbol) return;
      await firestoreSendEmote(gameRoom.id, mySymbol, emoteText, isFriendRoomRef.current);
    },
    [gameRoom, mySymbol]
  );

  /**
   * Requests a rematch in completed online game
   */
  const handleRequestRematch = useCallback(async () => {
    if (!gameRoom || !mySymbol) return;
    await requestRematch(
      gameRoom.id,
      mySymbol,
      gameRoom.playerX,
      gameRoom.playerO,
      gameRoom.rematchRequests || {},
      isFriendRoomRef.current
    );
  }, [gameRoom, mySymbol]);

  /**
   * Forfeits/leaves active online game
   */
  const leaveGame = useCallback(() => {
    if (gameRoom && gameRoom.id && mySymbol) {
      abandonOnlineGame(gameRoom.id, mySymbol, isFriendRoomRef.current);
    }
    cleanupGameSession();
    setSearchState('idle');
    setGameRoom(null);
    setMySymbol(null);
    setMatchError(null);
    setOpponentDisconnected(false);
    setCreatedRoomCode(null);
    setIsFriendRoom(false);
  }, [gameRoom, mySymbol, cleanupGameSession]);

  /**
   * Resets online session scores
   */
  const resetScores = useCallback(() => {
    setScores({ xWins: 0, oWins: 0, draws: 0 });
    setStreaks({ xStreak: 0, oStreak: 0 });
  }, []);

  const isMyTurn = Boolean(
    gameRoom &&
      gameRoom.status === 'in_progress' &&
      ((mySymbol === 'X' && gameRoom.turn === gameRoom.playerX) ||
        (mySymbol === 'O' && gameRoom.turn === gameRoom.playerO))
  );

  const myRematchRequested = Boolean(
    gameRoom &&
      gameRoom.rematchRequests &&
      ((mySymbol === 'X' && gameRoom.rematchRequests[gameRoom.playerX]) ||
        (mySymbol === 'O' && gameRoom.rematchRequests[gameRoom.playerO]))
  );

  return {
    authUserId,
    isAuthLoading,
    authError,
    searchState,
    matchError,
    gameRoom,
    mySymbol,
    isMyTurn,
    scores,
    streaks,
    isTimedMode,
    moveTimeLeft,
    opponentDisconnected,
    myRematchRequested,
    createdRoomCode,
    isFriendRoom,
    startMatchmaking,
    createPrivateRoom,
    joinPrivateRoom,
    handleCellClick,
    handleSendEmote,
    handleRequestRematch,
    leaveGame,
    resetScores,
  };
}
