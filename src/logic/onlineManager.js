import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const QUEUE_COLLECTION = 'matchmakingQueue';
const GAMES_COLLECTION = 'games';
const FRIEND_ROOMS_COLLECTION = 'friendRooms';

/**
 * Generates a short 5-character uppercase room code.
 * Excludes ambiguous characters like 0, O, 1, I.
 */
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Enters matchmaking queue or pairs immediately with a waiting player.
 */
export async function joinMatchmakingQueue(userId, userDisplayName, onMatchFound, onError) {
  let unsubQueue = null;
  let queueDocId = null;
  const currentDisplayName = userDisplayName || 'Guest';

  try {
    const queueRef = collection(db, QUEUE_COLLECTION);
    
    // Query for any player waiting in queue
    const q = query(
      queueRef,
      where('status', '==', 'waiting'),
      orderBy('createdAt', 'asc'),
      limit(10)
    );

    let waitingDocs = [];
    try {
      const snapshot = await getDocs(q);
      snapshot.forEach((d) => waitingDocs.push({ id: d.id, ...d.data() }));
    } catch (err) {
      console.warn("Queue search fallback (index or query check):", err);
      const fallbackQ = query(queueRef, where('status', '==', 'waiting'), limit(10));
      const snapshot = await getDocs(fallbackQ);
      snapshot.forEach((d) => waitingDocs.push({ id: d.id, ...d.data() }));
    }

    // Filter out user's own previous queue entries if any
    const opponentDoc = waitingDocs.find((doc) => doc.player1Id !== userId);

    if (opponentDoc) {
      // First-come-first-served: Pair with opponentDoc!
      const gameRef = doc(collection(db, GAMES_COLLECTION));
      const gameId = gameRef.id;

      const playerX = opponentDoc.player1Id;
      const playerO = userId;
      const playerXName = opponentDoc.player1Name || 'Guest';
      const playerOName = currentDisplayName;

      const newGameData = {
        gameId,
        board: Array(9).fill(null),
        playerX,
        playerO,
        playerXName,
        playerOName,
        turn: playerX, // Player X starts
        status: 'in_progress', // 'in_progress' | 'win' | 'draw' | 'abandoned'
        winnerInfo: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        rematchRequests: { [playerX]: false, [playerO]: false },
      };

      // Create Game Doc in Firestore
      await setDoc(gameRef, newGameData);

      // Update opponent's queue doc to notify them
      const opponentQueueRef = doc(db, QUEUE_COLLECTION, opponentDoc.id);
      await updateDoc(opponentQueueRef, {
        status: 'matched',
        gameId,
        player2Id: userId,
        player2Name: playerOName,
      });

      onMatchFound({
        gameId,
        mySymbol: 'O',
        playerX,
        playerO,
        playerXName,
        playerOName,
      });

      return () => {};
    } else {
      // No waiting opponent -> Create a new queue doc for current user
      const queueDocRef = doc(collection(db, QUEUE_COLLECTION));
      queueDocId = queueDocRef.id;

      await setDoc(queueDocRef, {
        player1Id: userId,
        player1Name: currentDisplayName,
        status: 'waiting',
        gameId: null,
        createdAt: serverTimestamp(),
      });

      // Listen to the queue doc for when an opponent pairs up
      unsubQueue = onSnapshot(queueDocRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.status === 'matched' && data.gameId) {
            onMatchFound({
              gameId: data.gameId,
              mySymbol: 'X',
              playerX: userId,
              playerO: data.player2Id,
              playerXName: currentDisplayName,
              playerOName: data.player2Name || 'Guest',
            });
            // Clean up queue doc after successful pairing
            deleteDoc(queueDocRef).catch(() => {});
          }
        }
      });

      return () => {
        if (unsubQueue) unsubQueue();
        if (queueDocId) {
          deleteDoc(doc(db, QUEUE_COLLECTION, queueDocId)).catch(() => {});
        }
      };
    }
  } catch (err) {
    console.error("Matchmaking error:", err);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Creates a private friend room with a 5-character shareable code.
 */
export async function createFriendRoom(userId, userDisplayName, onMatchFound, onError) {
  try {
    const roomCode = generateRoomCode();
    const roomDocRef = doc(db, FRIEND_ROOMS_COLLECTION, roomCode);
    const creatorName = userDisplayName || 'Player 1';

    const initialRoomData = {
      code: roomCode,
      playerX: userId,
      playerO: null,
      playerXName: creatorName,
      playerOName: null,
      board: Array(9).fill(null),
      turn: userId,
      status: 'waiting',
      winnerInfo: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      rematchRequests: {},
    };

    await setDoc(roomDocRef, initialRoomData);

    // Listen to room document for friend join
    const unsub = onSnapshot(
      roomDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.status === 'in_progress' && data.playerO) {
            onMatchFound({
              gameId: roomCode,
              mySymbol: 'X',
              playerX: userId,
              playerO: data.playerO,
              playerXName: creatorName,
              playerOName: data.playerOName || 'Friend',
              isFriendRoom: true,
            });
          }
        }
      },
      (err) => {
        console.error("Friend room error:", err);
        if (onError) onError(err);
      }
    );

    return {
      roomCode,
      cancel: () => {
        unsub();
        deleteDoc(roomDocRef).catch(() => {});
      },
    };
  } catch (err) {
    console.error("Error creating friend room:", err);
    if (onError) onError(err);
    return null;
  }
}

/**
 * Joins an existing private friend room using a 5-character room code.
 */
export async function joinFriendRoom(userId, userDisplayName, inputCode) {
  const roomCode = (inputCode || '').trim().toUpperCase();
  if (!roomCode || roomCode.length < 5) {
    return { success: false, error: 'Please enter a valid 5-character room code.' };
  }

  try {
    const roomDocRef = doc(db, FRIEND_ROOMS_COLLECTION, roomCode);
    const snapshot = await getDoc(roomDocRef);

    if (!snapshot.exists()) {
      return { success: false, error: 'Room not found. Please double-check the 5-character code.' };
    }

    const data = snapshot.data();

    // Verify room is waiting for player
    if (data.status !== 'waiting') {
      return { success: false, error: 'Room is already full or game has finished.' };
    }

    // 10-minute expiry check
    if (data.createdAt) {
      const createdTime = data.createdAt.seconds ? data.createdAt.seconds * 1000 : Date.now();
      const tenMinutes = 10 * 60 * 1000;
      if (Date.now() - createdTime > tenMinutes) {
        return { success: false, error: 'This room code has expired (10-minute limit).' };
      }
    }

    const joinerName = userDisplayName || 'Friend';

    await updateDoc(roomDocRef, {
      playerO: userId,
      playerOName: joinerName,
      status: 'in_progress',
      updatedAt: serverTimestamp(),
      rematchRequests: { [data.playerX]: false, [userId]: false },
    });

    return {
      success: true,
      gameId: roomCode,
      mySymbol: 'O',
      playerX: data.playerX,
      playerO: userId,
      playerXName: data.playerXName,
      playerOName: joinerName,
      isFriendRoom: true,
    };
  } catch (err) {
    console.error("Error joining friend room:", err);
    return { success: false, error: 'Failed to join friend room. Check internet connection.' };
  }
}

/**
 * Subscribes to an online game as a read-only spectator and updates live spectator count.
 */
export function spectateOnlineGame(gameId, onGameUpdate, onError, isFriendRoom = false) {
  const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
  const gameDocRef = doc(db, collectionName, gameId);

  // Increment spectator count
  updateDoc(gameDocRef, { spectatorCount: increment(1) }).catch(() => {});

  const unsub = onSnapshot(
    gameDocRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onGameUpdate({ id: snapshot.id, ...snapshot.data() });
      } else {
        if (onError) onError(new Error("Game room document does not exist."));
      }
    },
    (err) => {
      console.error("Spectator listener error:", err);
      if (onError) onError(err);
    }
  );

  return () => {
    unsub();
    // Decrement spectator count on leave
    updateDoc(gameDocRef, { spectatorCount: increment(-1) }).catch(() => {});
  };
}

/**
 * Subscribes to realtime updates of an active game room (Quick Match or Friend Room).
 */
export function subscribeToOnlineGame(gameId, onGameUpdate, onError, isFriendRoom = false) {
  const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
  const gameDocRef = doc(db, collectionName, gameId);

  return onSnapshot(
    gameDocRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onGameUpdate({ id: snapshot.id, ...snapshot.data() });
      } else {
        if (onError) onError(new Error("Game room document does not exist."));
      }
    },
    (err) => {
      console.error("Game room subscription error:", err);
      if (onError) onError(err);
    }
  );
}

/**
 * Sends a player's move to Firestore.
 */
export async function sendOnlineMove(gameId, board, nextTurn, status, winnerInfo = null, isFriendRoom = false) {
  try {
    const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
    const gameDocRef = doc(db, collectionName, gameId);
    const updatePayload = {
      board,
      turn: nextTurn,
      status,
      updatedAt: serverTimestamp(),
    };
    if (winnerInfo) {
      updatePayload.winnerInfo = winnerInfo;
    }
    await updateDoc(gameDocRef, updatePayload);
  } catch (err) {
    console.error("Failed to send online move:", err);
    throw err;
  }
}

/**
 * Updates player heartbeat timestamp for disconnect monitoring.
 */
export async function updateHeartbeat(gameId, isPlayerX, isFriendRoom = false) {
  try {
    const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
    const gameDocRef = doc(db, collectionName, gameId);
    const fieldToUpdate = isPlayerX ? 'lastActiveX' : 'lastActiveO';
    await updateDoc(gameDocRef, {
      [fieldToUpdate]: Date.now(),
    });
  } catch (_err) {
    // Silent catch for periodic heartbeat failures
  }
}

/**
 * Marks game status as abandoned by a player.
 */
export async function abandonOnlineGame(gameId, playerSymbol, isFriendRoom = false) {
  try {
    const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
    const gameDocRef = doc(db, collectionName, gameId);
    await updateDoc(gameDocRef, {
      status: 'abandoned',
      abandonedBy: playerSymbol,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to mark game as abandoned:", err);
  }
}

/**
 * Handles rematch request state.
 */
export async function requestRematch(gameId, playerSymbol, playerXId, playerOId, currentRematches = {}, isFriendRoom = false) {
  try {
    const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
    const gameDocRef = doc(db, collectionName, gameId);
    const myId = playerSymbol === 'X' ? playerXId : playerOId;
    const opponentId = playerSymbol === 'X' ? playerOId : playerXId;

    const newRematchState = {
      ...currentRematches,
      [myId]: true,
    };

    // If opponent has already requested rematch too, reset board for a new round
    if (newRematchState[opponentId]) {
      await updateDoc(gameDocRef, {
        board: Array(9).fill(null),
        status: 'in_progress',
        winnerInfo: null,
        turn: playerXId, // X starts next game
        rematchRequests: {
          [playerXId]: false,
          [playerOId]: false,
        },
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(gameDocRef, {
        rematchRequests: newRematchState,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    console.error("Failed to process rematch request:", err);
    throw err;
  }
}

/**
 * Sends a quick reaction emote in an active online game.
 */
export async function sendEmote(gameId, senderSymbol, emoteText, isFriendRoom = false) {
  try {
    const collectionName = isFriendRoom ? FRIEND_ROOMS_COLLECTION : GAMES_COLLECTION;
    const gameDocRef = doc(db, collectionName, gameId);
    await updateDoc(gameDocRef, {
      latestEmote: {
        sender: senderSymbol,
        text: emoteText,
        timestamp: Date.now(),
      },
    });
  } catch (err) {
    console.error("Failed to send emote:", err);
  }
}
