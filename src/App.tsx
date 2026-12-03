import React, { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import confetti from 'canvas-confetti';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Crown,
  Plus,
  Bell,
  Mail,
  Settings,
  Gift,
  CheckSquare,
  Calendar,
  Compass,
  ShoppingCart,
  ArrowLeftRight,
  Home,
  Layers,
  BarChart3,
  Landmark,
  MessageSquare,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Camera,
  ShieldCheck,
  RotateCw,
  Footprints,
} from 'lucide-react';
import {
  INITIAL_BOARD_TILES,
  INITIAL_PLAYERS,
  CHANCE_CARDS,
  BoardTile,
  PlayerState,
  ChatMessage,
} from './data/monopolyData.ts';
import { Monopoly3DCanvas } from './components/Monopoly3DCanvas.tsx';
import { PlayerAvatarIllustration } from './components/GameIllustrations.tsx';
import {
  PropertyDetailsModal,
  ChanceCardModal,
  MyProfileModal,
  HomeLobbyModal,
  DailySpinModal,
  TradeAndAssetsModal,
} from './components/GameModals.tsx';
import { AdminAndStackModal } from './components/AdminAndStackModal.tsx';
import {
  auth,
  signInWithGooglePopup,
  signOutUser,
  syncOrLoadUserProfile,
  updateCloudUserProfile,
} from './lib/firebase.ts';
import { soundFX } from './lib/soundEffects.ts';

function formatNetWorthLabel(cash: number, propertyValue: number): string {
  const total = Math.max(0, cash + propertyValue) * 500;
  if (total >= 1000000) {
    return `${(total / 1000000).toFixed(2)}M`;
  }
  return `${Math.round(total / 1000)}K`;
}

// Helper to render realistic 3x3 pip dots on the single UI die (1..6)
function SinglePipDieBadge({
  value,
  isRolling,
}: {
  value: number;
  isRolling: boolean;
}) {
  const safeVal = Math.max(1, Math.min(6, value || 1));
  const pipMap: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const activeCells = pipMap[safeVal] || [4];

  return (
    <div
      className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-white via-[#fffbeb] to-[#e2e8f0] border-2 border-white shadow-[0_6px_14px_rgba(0,0,0,0.55),inset_0_-2px_4px_rgba(0,0,0,0.2)] p-1.5 grid grid-cols-3 grid-rows-3 gap-0.5 transition-transform ${
        isRolling ? 'animate-spin scale-110' : '-rotate-6 hover:rotate-0'
      }`}
    >
      {Array.from({ length: 9 }).map((_, idx) => {
        const hasPip = activeCells.includes(idx);
        const isCenterAce = safeVal === 1 && idx === 4;
        return (
          <div key={idx} className="flex items-center justify-center">
            {hasPip && (
              <span
                className={`rounded-full shadow-inner ${
                  isCenterAce
                    ? 'w-3 h-3 bg-red-600'
                    : 'w-2 h-2 sm:w-2.5 sm:h-2.5 bg-slate-900'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  // Socket.IO & Authoritative Game State
  const socketRef = useRef<Socket | null>(null);
  const [roomId, setRoomId] = useState<string>('DELUXE-01');
  const [tiles, setTiles] = useState<BoardTile[]>(INITIAL_BOARD_TILES);
  const [players, setPlayers] = useState<PlayerState[]>(INITIAL_PLAYERS);
  const [currentTurnIndex, setCurrentTurnIndex] = useState<number>(0);
  // Single die system (dice[0] holds 1..6)
  const [dice, setDice] = useState<[number, number]>([6, 0]);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [isPawnWalking, setIsPawnWalking] = useState<boolean>(false);
  const [logs, setLogs] = useState<string[]>([
    'Welcome to Monopoly Deluxe 3D! Tap ROLL DICE to walk box-by-box.',
  ]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      senderId: 'p2',
      senderName: 'Neha',
      text: 'Welcome to Monopoly Deluxe 3D!',
      timestamp: '11:50',
    },
  ]);
  const [economyConfig, setEconomyConfig] = useState({
    startingCash: 2500,
    goSalary: 200,
    taxAmount: 200,
    maxHouses: 4,
  });

  // Viewport & Forced Widescreen Landscape Orientation State
  const [viewport, setViewport] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));
  const [autoRotateLandscape, setAutoRotateLandscape] = useState<boolean>(true);

  useEffect(() => {
    const handleViewportResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleViewportResize);
    window.addEventListener('orientationchange', handleViewportResize);
    return () => {
      window.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('orientationchange', handleViewportResize);
    };
  }, []);

  const isPortraitViewport = viewport.width < viewport.height;
  const isRotated90 = isPortraitViewport && autoRotateLandscape;

  // Top-level Account Meta Progression
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [playerName, setPlayerName] = useState<string>('Sma');
  const [level, setLevel] = useState<number>(24);
  const [xp, setXp] = useState<number>(12450);
  const maxXp = 15000;
  const [coins, setCoins] = useState<number>(1250000);
  const [gems, setGems] = useState<number>(3480);
  const [tickets, setTickets] = useState<number>(30);
  const [matchesPlayed, setMatchesPlayed] = useState<number>(245);
  const [matchesWon, setMatchesWon] = useState<number>(167);

  // UI Modals & HUD state
  const [selectedTile, setSelectedTile] = useState<BoardTile | null>(null);
  const [pendingCardModal, setPendingCardModal] = useState<{
    title: string;
    description: string;
    amount: number;
  } | null>(null);
  const [activeChanceCard, setActiveChanceCard] = useState<{
    title: string;
    description: string;
    amount: number;
  } | null>(null);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showHomeLobbyModal, setShowHomeLobbyModal] = useState<boolean>(false);
  const [showSpinModal, setShowSpinModal] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [utilityModalMode, setUtilityModalMode] = useState<
    'trade' | 'assets' | 'bank' | 'chat' | 'rewards' | 'missions' | 'events' | 'shop' | null
  >(null);
  const [toastBanner, setToastBanner] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<'isometric' | 'top' | 'cinematic'>('isometric');

  const triggerToast = useCallback((msg: string) => {
    setToastBanner(msg);
  }, []);

  useEffect(() => {
    if (!toastBanner) return;
    const timer = setTimeout(() => setToastBanner(null), 3200);
    return () => clearTimeout(timer);
  }, [toastBanner]);

  // Display pending Chance / Community Chest card only AFTER the pawn finishes walking box-by-box
  useEffect(() => {
    if (!isPawnWalking && pendingCardModal) {
      setActiveChanceCard(pendingCardModal);
      setPendingCardModal(null);
    }
  }, [isPawnWalking, pendingCardModal]);

  // Connect Firebase Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const profile = await syncOrLoadUserProfile(user, {
            displayName: playerName,
            avatarId: 'sma',
            level,
            xp,
            coins,
            gems,
            tickets,
            matchesPlayed,
            matchesWon,
          });
          setPlayerName(profile.displayName);
          setLevel(profile.level);
          setXp(profile.xp);
          setCoins(profile.coins);
          setGems(profile.gems);
          setTickets(profile.tickets);
          setMatchesPlayed(profile.matchesPlayed);
          setMatchesWon(profile.matchesWon);
        } catch (err) {
          console.error('Error syncing cloud profile:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // Connect Socket.IO Real-Time Server (supports Web & Capacitor Android APK)
  useEffect(() => {
    const envServerUrl = import.meta.env.VITE_SERVER_URL as string | undefined;
    const isCapacitorNative =
      typeof window !== 'undefined' &&
      (window.location.protocol === 'capacitor:' ||
        (window.location.hostname === 'localhost' && window.location.port === ''));
    const serverEndpoint =
      envServerUrl ||
      (isCapacitorNative
        ? 'https://ais-pre-wh67hmdthmdvv6n3fm4zw4-899561154011.asia-southeast1.run.app'
        : undefined);

    const socket = serverEndpoint
      ? io(serverEndpoint, { transports: ['websocket', 'polling'] })
      : io({ transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('room:join', { roomId, playerName, mode: 'online' });
    });

    socket.on('room:state', (roomState) => {
      if (!roomState) return;
      setTiles(roomState.tiles);
      setPlayers(roomState.players);
      setCurrentTurnIndex(roomState.currentTurnIndex);
      setDice(roomState.dice);
      setLogs(roomState.logs || []);
      setChatMessages(roomState.chat || []);
      if (roomState.economyConfig) {
        setEconomyConfig(roomState.economyConfig);
      }
      if (roomState.lastCardDrawn) {
        setPendingCardModal({
          title: roomState.lastCardDrawn.title,
          description: roomState.lastCardDrawn.description,
          amount: roomState.lastCardDrawn.amount,
        });
      }
      setSelectedTile((prev) => {
        if (!prev) return null;
        return roomState.tiles.find((t: BoardTile) => t.id === prev.id) || prev;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  const currentPlayer = players[currentTurnIndex] || players[0];
  const humanPlayer = players[0] || INITIAL_PLAYERS[0];
  const singleDieValue = dice[0] || 6;

  // Standalone Offline / Local APK Engine Fallback (runs when phone is offline or socket disconnected)
  const executeLocalSingleDieRoll = useCallback(
    (activePlayerId: string) => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      setDice([d1, 0]);

      setPlayers((prevPlayers) => {
        const nextPlayers = prevPlayers.map((p) => ({ ...p }));
        const player = nextPlayers.find((p) => p.id === activePlayerId) || nextPlayers[0];
        if (!player) return prevPlayers;

        const oldPos = player.position;
        const newPos = (oldPos + d1) % 20;
        let passedGo = false;
        if (oldPos + d1 >= 20) {
          player.cash += economyConfig.goSalary;
          passedGo = true;
        }
        player.position = newPos;

        const landedTile = tiles[newPos];
        let logText = `${player.name} rolled ${d1} and walked to ${landedTile.name}.`;
        if (passedGo) {
          logText += ` Passed GO (+₹${economyConfig.goSalary})!`;
        }

        if (landedTile.type === 'tax') {
          player.cash = Math.max(0, player.cash - economyConfig.taxAmount);
          logText += ` Paid ₹${economyConfig.taxAmount} Tax.`;
        } else if (landedTile.type === 'chance' || landedTile.type === 'chest') {
          const deckCards = CHANCE_CARDS.filter((c) => c.deck === landedTile.type);
          const card =
            deckCards[Math.floor(Math.random() * deckCards.length)] || CHANCE_CARDS[0];
          player.cash = Math.max(0, player.cash + card.amount);
          if (typeof card.moveToTile === 'number') {
            player.position = card.moveToTile;
          }
          setPendingCardModal({
            title: card.title,
            description: card.description,
            amount: card.amount,
          });
          logText += ` Drew ${card.title}: "${card.description}"`;
        } else if (
          (landedTile.type === 'property' || landedTile.type === 'utility') &&
          landedTile.ownerId &&
          landedTile.ownerId !== player.id &&
          !landedTile.isMortgaged
        ) {
          const owner = nextPlayers.find((p) => p.id === landedTile.ownerId);
          if (owner) {
            const rentTable = [
              landedTile.baseRent,
              landedTile.rent1House,
              landedTile.rent2Houses,
              landedTile.rent3Houses,
              landedTile.rent4Houses,
              landedTile.rentHotel,
            ];
            const rent = rentTable[Math.min(5, landedTile.houses)] || landedTile.baseRent;
            player.cash = Math.max(0, player.cash - rent);
            owner.cash += rent;
            logText += ` Paid ₹${rent} rent to ${owner.name}.`;
          }
        } else if (
          (landedTile.type === 'property' || landedTile.type === 'utility') &&
          !landedTile.ownerId &&
          player.isBot &&
          player.cash >= landedTile.price + 250
        ) {
          player.cash -= landedTile.price;
          setTiles((prevTiles) =>
            prevTiles.map((t) => (t.id === landedTile.id ? { ...t, ownerId: player.id } : t))
          );
          logText += ` ${player.name} bought ${landedTile.name} for ₹${landedTile.price}!`;
        }

        // Recalculate Net Worth labels
        nextPlayers.forEach((p) => {
          const propVal = tiles
            .filter((t) => t.ownerId === p.id)
            .reduce((acc, t) => acc + t.price + t.houses * t.houseCost, 0);
          p.displayNetWorth = formatNetWorthLabel(p.cash, propVal);
        });

        setLogs((prevLogs) => [logText, ...prevLogs.slice(0, 24)]);
        return nextPlayers;
      });
    },
    [economyConfig, tiles]
  );

  const handleRollDice = () => {
    if (isRolling || isPawnWalking) return;
    soundFX.playDiceRoll();
    setIsRolling(true);

    const activePlayer = players[currentTurnIndex] || players[0];

    setTimeout(() => {
      setIsRolling(false);
      if (socketRef.current?.connected) {
        socketRef.current.emit('game:rollDice', {
          roomId,
          playerId: activePlayer.id,
        });
      } else {
        executeLocalSingleDieRoll(activePlayer.id);
      }

      if (activePlayer.id === 'p1') {
        const nextXp = xp + 125;
        const nextCoins = coins + 2500;
        setXp(nextXp >= maxXp ? nextXp - maxXp : nextXp);
        if (nextXp >= maxXp) setLevel((l) => l + 1);
        setCoins(nextCoins);
        if (firebaseUser) {
          updateCloudUserProfile(firebaseUser.uid, {
            xp: nextXp >= maxXp ? nextXp - maxXp : nextXp,
            coins: nextCoins,
          }).catch(() => {});
        }
      }
    }, 620);
  };

  const handleEndTurn = useCallback(() => {
    if (isRolling || isPawnWalking) return;
    soundFX.playClick();
    if (socketRef.current?.connected) {
      socketRef.current.emit('game:endTurn', { roomId });
    } else {
      setCurrentTurnIndex((prev) => (prev + 1) % players.length);
    }
  }, [isRolling, isPawnWalking, roomId, players.length]);

  // Automatic Bot Turn Execution — waits until any box-by-box pawn walk finishes
  const botHasRolledRef = useRef<string | null>(null);
  useEffect(() => {
    const active = players[currentTurnIndex];
    if (!active || !active.isBot) {
      botHasRolledRef.current = null;
      return;
    }
    if (isRolling || isPawnWalking) return;

    const turnKey = `${currentTurnIndex}-${active.id}`;
    if (botHasRolledRef.current !== turnKey) {
      const rollTimer = setTimeout(() => {
        botHasRolledRef.current = turnKey;
        soundFX.playDiceRoll();
        setIsRolling(true);
        setTimeout(() => {
          setIsRolling(false);
          if (socketRef.current?.connected) {
            socketRef.current.emit('game:rollDice', {
              roomId,
              playerId: active.id,
            });
          } else {
            executeLocalSingleDieRoll(active.id);
          }
        }, 600);
      }, 900);
      return () => clearTimeout(rollTimer);
    } else {
      // Bot already rolled and pawn finished walking box-by-box -> advance turn
      const endTimer = setTimeout(() => {
        botHasRolledRef.current = null;
        if (socketRef.current?.connected) {
          socketRef.current.emit('game:endTurn', { roomId });
        } else {
          setCurrentTurnIndex((prev) => (prev + 1) % players.length);
        }
      }, 850);
      return () => clearTimeout(endTimer);
    }
  }, [
    currentTurnIndex,
    players,
    isRolling,
    isPawnWalking,
    roomId,
    executeLocalSingleDieRoll,
  ]);

  const handleBuyProperty = (tileId: number) => {
    soundFX.playCoinChime();
    if (socketRef.current?.connected) {
      socketRef.current.emit('game:buyProperty', {
        roomId,
        playerId: humanPlayer.id,
        tileId,
      });
    } else {
      const targetTile = tiles.find((t) => t.id === tileId);
      if (targetTile && !targetTile.ownerId && humanPlayer.cash >= targetTile.price) {
        setTiles((prev) =>
          prev.map((t) => (t.id === tileId ? { ...t, ownerId: humanPlayer.id } : t))
        );
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === humanPlayer.id ? { ...p, cash: p.cash - targetTile.price } : p
          )
        );
        setSelectedTile((prev) =>
          prev && prev.id === tileId ? { ...prev, ownerId: humanPlayer.id } : prev
        );
      }
    }
    triggerToast('Property purchased! Deed added to your portfolio.');
  };

  const handleBuildHouse = (tileId: number) => {
    soundFX.playCoinChime();
    if (socketRef.current?.connected) {
      socketRef.current.emit('game:buildHouse', {
        roomId,
        playerId: humanPlayer.id,
        tileId,
      });
    } else {
      const targetTile = tiles.find((t) => t.id === tileId);
      if (
        targetTile &&
        targetTile.ownerId === humanPlayer.id &&
        targetTile.houses < 5 &&
        humanPlayer.cash >= targetTile.houseCost
      ) {
        setTiles((prev) =>
          prev.map((t) => (t.id === tileId ? { ...t, houses: t.houses + 1 } : t))
        );
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === humanPlayer.id ? { ...p, cash: p.cash - targetTile.houseCost } : p
          )
        );
        setSelectedTile((prev) =>
          prev && prev.id === tileId ? { ...prev, houses: prev.houses + 1 } : prev
        );
      }
    }
    triggerToast('3D House / Hotel constructed on board!');
  };

  const handleMortgageProperty = (tileId: number) => {
    soundFX.playClick();
    if (socketRef.current?.connected) {
      socketRef.current.emit('game:mortgage', {
        roomId,
        playerId: humanPlayer.id,
        tileId,
      });
    } else {
      setTiles((prev) =>
        prev.map((t) => (t.id === tileId ? { ...t, isMortgaged: !t.isMortgaged } : t))
      );
      setSelectedTile((prev) =>
        prev && prev.id === tileId ? { ...prev, isMortgaged: !prev.isMortgaged } : prev
      );
    }
    triggerToast('Property mortgage status updated.');
  };

  const handleClaimReward = (coinsDelta: number, gemsDelta: number, label: string) => {
    soundFX.playCoinChime();
    confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
    const nextCoins = coins + coinsDelta;
    const nextGems = gems + gemsDelta;
    setCoins(nextCoins);
    setGems(nextGems);
    triggerToast(`${label}: +${coinsDelta.toLocaleString()} Coins & +${gemsDelta} Gems!`);
    if (firebaseUser) {
      updateCloudUserProfile(firebaseUser.uid, {
        coins: nextCoins,
        gems: nextGems,
      }).catch(() => {});
    }
  };

  const handleUpdatePlayerName = (newName: string) => {
    setPlayerName(newName);
    socketRef.current?.emit('room:join', { roomId, playerName: newName });
    if (firebaseUser) {
      updateCloudUserProfile(firebaseUser.uid, { displayName: newName }).catch(() => {});
    }
  };

  const winRate = matchesPlayed > 0 ? Math.round((matchesWon / matchesPlayed) * 100) : 68;

  const rightMenuButtons = [
    {
      id: 'rewards',
      label: 'Rewards',
      icon: Gift,
      color: 'from-red-500 to-amber-500',
      badge: true,
      onClick: () => setUtilityModalMode('rewards'),
    },
    {
      id: 'missions',
      label: 'Missions',
      icon: CheckSquare,
      color: 'from-amber-400 to-orange-500',
      badge: false,
      onClick: () => setUtilityModalMode('missions'),
    },
    {
      id: 'events',
      label: 'Events',
      icon: Calendar,
      color: 'from-rose-500 to-pink-600',
      badge: false,
      onClick: () => setUtilityModalMode('events'),
    },
    {
      id: 'spin',
      label: 'Spin',
      icon: Compass,
      color: 'from-fuchsia-500 to-cyan-400',
      badge: false,
      onClick: () => setShowSpinModal(true),
    },
    {
      id: 'shop',
      label: 'Shop',
      icon: ShoppingCart,
      color: 'from-yellow-400 to-amber-600',
      badge: false,
      onClick: () => setUtilityModalMode('shop'),
    },
  ];

  // Outer wrapper automatically rotates 90 degrees into full-screen Landscape mode when viewed on a portrait screen
  const landscapeContainerStyle: React.CSSProperties = isRotated90
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${viewport.height}px`,
        height: `${viewport.width}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
      }
    : {
        position: 'relative',
        width: '100vw',
        height: '100vh',
      };

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#140c08] select-none">
      <div
        style={landscapeContainerStyle}
        className="overflow-hidden bg-[#180e09] select-none"
      >
        {/* 1. Full-Viewport 3D Isometric Monopoly Deluxe Board, Mahogany Table & City Center */}
        <div className="absolute inset-0 z-0">
          <Monopoly3DCanvas
            tiles={tiles}
            players={players}
            currentTurnIndex={currentTurnIndex}
            diceValue={singleDieValue}
            isRolling={isRolling}
            selectedTileId={selectedTile?.id ?? null}
            onSelectTile={(tile) => {
              soundFX.playClick();
              if (tile.type === 'chance' || tile.type === 'chest') {
                setActiveChanceCard({
                  title: tile.name,
                  description: 'Pay hospital fees',
                  amount: -100,
                });
              } else {
                setSelectedTile(tile);
              }
            }}
            cameraPreset={cameraPreset}
            isRotated90={isRotated90}
            onPawnWalkingChange={setIsPawnWalking}
          />
        </div>

        {/* Warm Vignette Frame */}
        <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_55px_rgba(0,0,0,0.65)]" />

        {/* 2. Widescreen Landscape Top HUD Bar (Matches Reference Image) */}
        <header className="relative z-20 flex items-center justify-between gap-2 px-3 sm:px-5 pt-2">
          {/* Left: Player Profile Pill (Sma Lv. 24 + XP Bar) */}
          <button
            onClick={() => {
              soundFX.playClick();
              setShowProfileModal(true);
            }}
            className="flex items-center gap-2 pr-3 sm:pr-4 pl-1 py-1 rounded-full bg-[#1a1333]/95 border-2 border-amber-400/75 shadow-[0_6px_18px_rgba(0,0,0,0.6)] hover:border-amber-300 transition-all shrink-0"
          >
            <PlayerAvatarIllustration avatarId="sma" size="sm" borderColor="#fbbf24" />
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                <span className="font-['Outfit'] font-extrabold text-xs sm:text-base text-white leading-none">
                  {playerName}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1">
                <span className="px-1.5 py-0.5 rounded bg-gradient-to-b from-amber-300 to-amber-500 text-stone-950 font-['Outfit'] font-black text-[9px] sm:text-[10px] leading-none shadow">
                  Lv. {level}
                </span>
                <div className="relative w-24 sm:w-32 h-3.5 rounded-full bg-[#0e0a1f] border border-indigo-300/35 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                    style={{ width: `${Math.min(100, Math.round((xp / maxXp) * 100))}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[9px] font-bold text-white tabular-nums">
                    {xp.toLocaleString()} / {maxXp.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </button>

          {/* Center: Live Step-by-Step Status Pill */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#1a1230]/90 border border-amber-400/35 text-xs text-slate-200 shadow-lg max-w-md truncate">
            {isPawnWalking ? (
              <span className="flex items-center gap-1.5 font-extrabold text-amber-300 animate-pulse">
                <Footprints className="w-3.5 h-3.5" />
                <span>
                  {currentPlayer.name}&apos;s Goti walking {singleDieValue}{' '}
                  {singleDieValue === 1 ? 'box' : 'boxes'}...
                </span>
              </span>
            ) : (
              <span className="truncate font-semibold text-amber-100">
                {logs[0] || `Turn: ${currentPlayer.name}`}
              </span>
            )}
          </div>

          {/* Right: Currencies (Coins, Gems, Tickets) & Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Coins */}
            <button
              onClick={() => setUtilityModalMode('shop')}
              className="flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 rounded-full bg-[#1a1333]/95 border border-indigo-300/40 shadow-lg"
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 border border-yellow-100 flex items-center justify-center font-['Outfit'] font-black text-stone-950 text-[11px] shadow">
                S
              </div>
              <span className="font-['Outfit'] font-extrabold text-xs sm:text-sm text-white tabular-nums">
                {coins.toLocaleString()}
              </span>
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow">
                <Plus className="w-3 h-3 stroke-[3]" />
              </span>
            </button>

            {/* Gems */}
            <button
              onClick={() => setUtilityModalMode('shop')}
              className="flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 rounded-full bg-[#1a1333]/95 border border-indigo-300/40 shadow-lg"
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-fuchsia-400 to-purple-700 border border-fuchsia-200 flex items-center justify-center text-white text-[10px] shadow">
                ◆
              </div>
              <span className="font-['Outfit'] font-extrabold text-xs sm:text-sm text-white tabular-nums">
                {gems.toLocaleString()}
              </span>
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow">
                <Plus className="w-3 h-3 stroke-[3]" />
              </span>
            </button>

            {/* Tickets 30/30 */}
            <button
              onClick={() => setShowSpinModal(true)}
              className="hidden sm:flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-[#1a1333]/95 border border-indigo-300/40 shadow-lg"
            >
              <span className="px-1 py-0.5 rounded bg-amber-400 text-stone-950 font-black text-[10px]">
                ★
              </span>
              <span className="font-['Outfit'] font-extrabold text-xs sm:text-sm text-white tabular-nums">
                {tickets}/30
              </span>
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow">
                <Plus className="w-3 h-3 stroke-[3]" />
              </span>
            </button>

            {/* Landscape Orientation Toggle Button (for Portrait Phones) */}
            {isPortraitViewport && (
              <button
                onClick={() => setAutoRotateLandscape((prev) => !prev)}
                className="px-2.5 h-8 sm:h-9 rounded-full bg-amber-400/20 border border-amber-400/70 flex items-center gap-1 text-amber-300 hover:bg-amber-400 hover:text-stone-950 font-['Outfit'] font-bold text-[11px] shadow-lg transition-colors"
                title="Toggle Landscape Rotation"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{autoRotateLandscape ? 'Landscape' : 'Rotate'}</span>
              </button>
            )}

            {/* Notifications Bell */}
            <button
              onClick={() => triggerToast(logs[0] || 'Match in progress')}
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1a1333]/95 border border-indigo-300/40 flex items-center justify-center text-slate-100 hover:text-amber-300 shadow-lg"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 border border-white" />
            </button>

            {/* Lobby Button */}
            <button
              onClick={() => setShowHomeLobbyModal(true)}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1a1333]/95 border border-indigo-300/40 flex items-center justify-center text-slate-100 hover:text-amber-300 shadow-lg"
              aria-label="Open Game Lobby"
              title="Home Lobby"
            >
              <Mail className="w-4 h-4" />
            </button>

            {/* Admin & Unity C# Stack Button */}
            <button
              onClick={() => setShowAdminModal(true)}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1a1333]/95 border border-amber-400/60 flex items-center justify-center text-amber-300 hover:bg-amber-400 hover:text-stone-950 shadow-lg transition-colors"
              aria-label="Open Admin Panel"
              title="Admin Panel & Unity C#"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Live Toast Notification */}
        {toastBanner && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 font-['Outfit'] font-extrabold text-xs sm:text-sm shadow-xl whitespace-nowrap">
            {toastBanner}
          </div>
        )}

        {/* Zen Mode Restore Button when HUD is collapsed */}
        {hudCollapsed && (
          <button
            onClick={() => setHudCollapsed(false)}
            className="absolute bottom-4 right-4 z-30 px-4 py-2 rounded-full bg-amber-400 text-stone-950 font-['Outfit'] font-extrabold text-xs shadow-xl flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4" />
            <span>Show Game HUD</span>
          </button>
        )}

        {!hudCollapsed && (
          <>
            {/* 3. Left Vertical 4-Player Roster Stack (Exact Match to Reference Photo) */}
            <aside className="absolute left-2.5 sm:left-4 top-14 sm:top-16 z-20 flex flex-col gap-1.5 sm:gap-2 w-36 sm:w-48">
              {players.map((player, index) => {
                const isTurn = currentTurnIndex === index;
                const currentBox = tiles[player.position]?.shortName || 'GO';
                return (
                  <div
                    key={player.id}
                    onClick={() => {
                      const t = tiles[player.position];
                      if (t) setSelectedTile(t);
                    }}
                    className={`cursor-pointer flex items-center justify-between px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-2xl transition-all ${
                      isTurn
                        ? 'bg-gradient-to-r from-[#2e235c]/95 to-[#1f1742]/95 border-2 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.5)] scale-[1.02]'
                        : 'bg-[#1a1433]/90 border border-indigo-300/30 hover:border-indigo-300/60 shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PlayerAvatarIllustration
                        avatarId={player.avatarId}
                        size="sm"
                        borderColor={isTurn ? '#fbbf24' : player.colorHex}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          {player.isCrown && (
                            <Crown className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                          )}
                          <span className="font-['Outfit'] font-bold text-xs sm:text-sm text-white truncate">
                            {player.name}
                          </span>
                        </div>
                        <div className="font-['Outfit'] font-extrabold text-[11px] sm:text-xs text-amber-300 tabular-nums">
                          ₹ {player.displayNetWorth}
                        </div>
                        <div className="text-[9px] text-slate-300/80 truncate">
                          Box: {currentBox}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span
                        className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-white/70 ${
                          isTurn ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-emerald-500/80'
                        }`}
                      />
                      {isTurn && (
                        <span className="text-[8px] font-black text-amber-300 tracking-wider">
                          TURN
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </aside>

            {/* 4. Right Vertical 5-Feature Button Stack (Rewards, Missions, Events, Spin, Shop) */}
            <aside className="absolute right-2.5 sm:right-4 top-14 sm:top-16 z-20 flex flex-col gap-1.5 sm:gap-2">
              {rightMenuButtons.map((btn) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.id}
                    onClick={() => {
                      soundFX.playClick();
                      btn.onClick();
                    }}
                    className="relative w-14 sm:w-16 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#281f54]/95 to-[#161030]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center justify-center gap-0.5 transition-transform hover:scale-105"
                  >
                    {btn.badge && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 border border-white text-[9px] font-bold text-white flex items-center justify-center">
                        !
                      </span>
                    )}
                    <div
                      className={`w-6 h-6 sm:w-7 sm:h-7 rounded-xl bg-gradient-to-br ${btn.color} flex items-center justify-center text-white shadow`}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className="font-['Outfit'] font-bold text-[10px] sm:text-[11px] text-white leading-tight">
                      {btn.label}
                    </span>
                  </button>
                );
              })}
            </aside>

            {/* 5. Bottom Action Dock (Trade | Build | Property | SINGLE-DIE ROLL DICE | Assets | Bank | Chat) */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-full max-w-4xl px-3 flex flex-col items-center">
              {/* Micro Control Strip Above Dock */}
              <div className="mb-1 flex items-center gap-2 px-3 py-0.5 rounded-full bg-[#150f2d]/85 border border-white/15 text-[10px] sm:text-xs text-slate-300 shadow">
                <span className="font-bold text-amber-300">
                  Turn: {currentPlayer.name} (Die: {singleDieValue})
                </span>
                <span>·</span>
                <button
                  onClick={() =>
                    setCameraPreset((prev) =>
                      prev === 'isometric'
                        ? 'cinematic'
                        : prev === 'cinematic'
                          ? 'top'
                          : 'isometric'
                    )
                  }
                  className="hover:text-white flex items-center gap-1 text-cyan-300 font-semibold"
                >
                  <Camera className="w-3 h-3" />
                  <span className="capitalize">{cameraPreset} Cam</span>
                </button>
                <span>·</span>
                <button
                  onClick={() => {
                    soundFX.enabled = !soundEnabled;
                    setSoundEnabled(!soundEnabled);
                  }}
                  className="hover:text-white flex items-center"
                >
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </button>
                <span>·</span>
                <button
                  onClick={() => setHudCollapsed(true)}
                  className="hover:text-white flex items-center gap-1"
                >
                  <EyeOff className="w-3 h-3 text-slate-400" />
                  <span>Zen</span>
                </button>
                <span>·</span>
                <button
                  onClick={() => setShowAdminModal(true)}
                  className="text-amber-300 hover:text-white font-bold flex items-center gap-1"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>Unity C#</span>
                </button>
                {!currentPlayer.isBot && !isPawnWalking && (
                  <>
                    <span>·</span>
                    <button
                      onClick={handleEndTurn}
                      className="font-bold text-emerald-300 hover:text-white underline"
                    >
                      Next Turn →
                    </button>
                  </>
                )}
              </div>

              {/* Main Bottom Action Buttons */}
              <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2.5">
                {/* Trade */}
                <button
                  onClick={() => {
                    soundFX.playClick();
                    setUtilityModalMode('trade');
                  }}
                  className="w-15 sm:w-19 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#2b2254]/95 to-[#171230]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center gap-0.5 transition-transform hover:scale-105"
                >
                  <ArrowLeftRight className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                  <span className="font-['Outfit'] font-bold text-[10px] sm:text-xs text-white">
                    Trade
                  </span>
                </button>

                {/* Build */}
                <button
                  onClick={() => {
                    soundFX.playClick();
                    const currentTile = tiles[humanPlayer.position];
                    const ownedTile =
                      currentTile && currentTile.ownerId === humanPlayer.id
                        ? currentTile
                        : tiles.find((t) => t.ownerId === humanPlayer.id) || tiles[2];
                    setSelectedTile(ownedTile);
                  }}
                  className="w-15 sm:w-19 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#2b2254]/95 to-[#171230]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center gap-0.5 transition-transform hover:scale-105"
                >
                  <Home className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                  <span className="font-['Outfit'] font-bold text-[10px] sm:text-xs text-white">
                    Build
                  </span>
                </button>

                {/* Property */}
                <button
                  onClick={() => {
                    soundFX.playClick();
                    const currentTile = tiles[humanPlayer.position];
                    setSelectedTile(
                      currentTile &&
                        (currentTile.type === 'property' || currentTile.type === 'utility')
                        ? currentTile
                        : tiles[2]
                    );
                  }}
                  className="w-15 sm:w-19 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#2b2254]/95 to-[#171230]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center gap-0.5 transition-transform hover:scale-105"
                >
                  <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
                  <span className="font-['Outfit'] font-bold text-[10px] sm:text-xs text-white">
                    Property
                  </span>
                </button>

                {/* Center Hero CTA: SINGLE-DIE ROLL DICE */}
                <button
                  onClick={handleRollDice}
                  disabled={isRolling || isPawnWalking}
                  className={`relative px-6 sm:px-11 pt-3.5 pb-2 sm:pt-4 sm:pb-2.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 border-[2.5px] border-yellow-200 shadow-[0_0_28px_rgba(245,158,11,0.8)] hover:brightness-110 active:scale-95 transition-all flex flex-col items-center shrink-0 ${
                    isPawnWalking ? 'opacity-90 cursor-wait' : ''
                  }`}
                >
                  <div className="-mt-7 sm:-mt-9 mb-0.5 flex items-center justify-center">
                    <SinglePipDieBadge value={singleDieValue} isRolling={isRolling} />
                  </div>
                  <span className="font-['Outfit'] font-black text-sm sm:text-xl tracking-wider text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)] whitespace-nowrap">
                    {isRolling
                      ? 'ROLLING...'
                      : isPawnWalking
                        ? `WALKING ${singleDieValue}...`
                        : 'ROLL DICE'}
                  </span>
                </button>

                {/* Assets */}
                <button
                  onClick={() => {
                    soundFX.playClick();
                    setUtilityModalMode('assets');
                  }}
                  className="w-15 sm:w-19 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#2b2254]/95 to-[#171230]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center gap-0.5 transition-transform hover:scale-105"
                >
                  <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                  <span className="font-['Outfit'] font-bold text-[10px] sm:text-xs text-white">
                    Assets
                  </span>
                </button>

                {/* Bank */}
                <button
                  onClick={() => {
                    soundFX.playClick();
                    setUtilityModalMode('bank');
                  }}
                  className="w-15 sm:w-19 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#2b2254]/95 to-[#171230]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center gap-0.5 transition-transform hover:scale-105"
                >
                  <Landmark className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                  <span className="font-['Outfit'] font-bold text-[10px] sm:text-xs text-white">
                    Bank
                  </span>
                </button>

                {/* Chat */}
                <button
                  onClick={() => {
                    soundFX.playClick();
                    setUtilityModalMode('chat');
                  }}
                  className="w-15 sm:w-19 py-1.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#2b2254]/95 to-[#171230]/95 border border-indigo-300/40 hover:border-amber-400 shadow-lg flex flex-col items-center gap-0.5 transition-transform hover:scale-105"
                >
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
                  <span className="font-['Outfit'] font-bold text-[10px] sm:text-xs text-white">
                    Chat
                  </span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* 6. Interactive Modals (Rendered inside the Landscape container so they also appear in Landscape) */}
        {selectedTile && (
          <PropertyDetailsModal
            tile={selectedTile}
            currentPlayer={humanPlayer}
            players={players}
            onClose={() => setSelectedTile(null)}
            onBuy={handleBuyProperty}
            onBuild={handleBuildHouse}
            onMortgage={handleMortgageProperty}
          />
        )}

        {activeChanceCard && (
          <ChanceCardModal
            card={activeChanceCard}
            onClose={() => setActiveChanceCard(null)}
          />
        )}

        {showProfileModal && (
          <MyProfileModal
            playerName={playerName}
            level={level}
            xp={xp}
            maxXp={maxXp}
            coins={coins}
            gems={gems}
            matchesPlayed={matchesPlayed}
            winRate={winRate}
            isSignedIn={Boolean(firebaseUser)}
            userEmail={firebaseUser?.email}
            onUpdateName={handleUpdatePlayerName}
            onGoogleSignIn={async () => {
              try {
                await signInWithGooglePopup();
                triggerToast('Signed in with Google & synced to Cloud Firestore!');
              } catch {
                triggerToast('Google Sign-In cancelled.');
              }
            }}
            onGoogleSignOut={async () => {
              await signOutUser();
              triggerToast('Signed out of Cloud Profile.');
            }}
            onClose={() => setShowProfileModal(false)}
          />
        )}

        {showHomeLobbyModal && (
          <HomeLobbyModal
            playerName={playerName}
            coins={coins}
            gems={gems}
            roomId={roomId}
            onStartMode={(mode, customRoom) => {
              const targetRoom = customRoom || roomId;
              setRoomId(targetRoom);
              if (socketRef.current?.connected) {
                socketRef.current.emit('room:join', {
                  roomId: targetRoom,
                  playerName,
                  mode,
                });
              } else {
                setTiles(INITIAL_BOARD_TILES);
                setPlayers(INITIAL_PLAYERS);
                setCurrentTurnIndex(0);
              }
              triggerToast(`Joined ${mode.toUpperCase()} Match (Room: ${targetRoom})`);
            }}
            onOpenProfile={() => {
              setShowHomeLobbyModal(false);
              setShowProfileModal(true);
            }}
            onOpenAdmin={() => {
              setShowHomeLobbyModal(false);
              setShowAdminModal(true);
            }}
            onClose={() => setShowHomeLobbyModal(false)}
          />
        )}

        {showSpinModal && (
          <DailySpinModal
            onReward={handleClaimReward}
            onClose={() => setShowSpinModal(false)}
          />
        )}

        {utilityModalMode && (
          <TradeAndAssetsModal
            mode={utilityModalMode}
            tiles={tiles}
            players={players}
            currentPlayer={humanPlayer}
            chatMessages={chatMessages}
            onSendChat={(text) => {
              if (socketRef.current?.connected) {
                socketRef.current.emit('chat:send', {
                  roomId,
                  senderId: humanPlayer.id,
                  senderName: playerName,
                  text,
                });
              } else {
                setChatMessages((prev) => [
                  ...prev,
                  {
                    id: `m-${Date.now()}`,
                    senderId: humanPlayer.id,
                    senderName: playerName,
                    text,
                    timestamp: new Date().toTimeString().slice(0, 5),
                  },
                ]);
              }
            }}
            onExecuteTrade={(toPlayerId, offeredTileId, requestedTileId, cash) => {
              soundFX.playCoinChime();
              if (socketRef.current?.connected) {
                socketRef.current.emit('trade:execute', {
                  roomId,
                  fromPlayerId: humanPlayer.id,
                  toPlayerId,
                  offeredTileId,
                  requestedTileId,
                  offeredCash: cash,
                });
              } else {
                setTiles((prev) =>
                  prev.map((t) => {
                    if (t.id === offeredTileId) return { ...t, ownerId: toPlayerId };
                    if (t.id === requestedTileId) return { ...t, ownerId: humanPlayer.id };
                    return t;
                  })
                );
              }
              triggerToast('Trade completed!');
            }}
            onSelectTileForDetails={(tile) => setSelectedTile(tile)}
            onClaimReward={handleClaimReward}
            onClose={() => setUtilityModalMode(null)}
          />
        )}

        {showAdminModal && (
          <AdminAndStackModal
            roomId={roomId}
            tiles={tiles}
            players={players}
            economyConfig={economyConfig}
            onResetRoom={() => {
              if (socketRef.current?.connected) {
                socketRef.current.emit('game:resetRoom', { roomId, mode: 'online' });
              } else {
                setTiles(INITIAL_BOARD_TILES);
                setPlayers(INITIAL_PLAYERS);
                setCurrentTurnIndex(0);
              }
              triggerToast('Board reset to fresh match state!');
            }}
            onRefreshState={() => {
              socketRef.current?.emit('room:join', { roomId, playerName });
              triggerToast('Admin changes broadcast to all connected players!');
            }}
            onClose={() => setShowAdminModal(false)}
          />
        )}
      </div>
    </div>
  );
}
