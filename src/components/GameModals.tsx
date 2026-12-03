import React, { useState } from 'react';
import {
  X,
  ArrowLeft,
  Lock,
  Home,
  Building2,
  Pencil,
  Trophy,
  ThumbsUp,
  Coins,
  Gem,
  Play,
  Globe,
  Users,
  Bot,
  Gift,
  CheckSquare,
  Calendar,
  ShoppingCart,
  Send,
  LogIn,
  LogOut,
  Sparkles,
  CheckCircle2,
  FastForward,
} from 'lucide-react';
import { BoardTile, PlayerState, ChatMessage } from '../data/monopolyData.ts';
import {
  PlayerAvatarIllustration,
  PropertyMansionIllustration,
  MonopolyLogoEmblem,
} from './GameIllustrations.tsx';

export const PropertyDetailsModal: React.FC<{
  tile: BoardTile;
  currentPlayer: PlayerState;
  players: PlayerState[];
  isLandingPrompt?: boolean;
  onClose: () => void;
  onBuy: (tileId: number) => void;
  onBuild: (tileId: number) => void;
  onMortgage: (tileId: number) => void;
}> = ({
  tile,
  currentPlayer,
  players,
  isLandingPrompt = false,
  onClose,
  onBuy,
  onBuild,
  onMortgage,
}) => {
  const owner = players.find((p) => p.id === tile.ownerId);
  const isOwner = tile.ownerId === currentPlayer.id;
  const isPurchasableType = tile.type === 'property' || tile.type === 'utility';
  const canBuy = !tile.ownerId && isPurchasableType && currentPlayer.cash >= tile.price;
  const canBuild =
    isOwner && tile.type === 'property' && tile.houses < 5 && currentPlayer.cash >= tile.houseCost;

  const displayPrice = tile.price || 400;
  const displayRent = tile.baseRent || 50;
  const r1 = tile.rent1House || 200;
  const r2 = tile.rent2Houses || 600;
  const r3 = tile.rent3Houses || 1400;
  const r4 = tile.rent4Houses || 1700;
  const rHotel = tile.rentHotel || 2000;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pt-6 pb-2 px-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#231d49] to-[#130f2b] border-2 border-amber-400/60 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Pinned Top Header with Both Back and Close Buttons */}
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#2c225a] via-[#3b2d78] to-[#2c225a] border-b border-indigo-300/25">
          <button
            onClick={onClose}
            className="px-2.5 py-1 rounded-full bg-[#1a1438] border border-indigo-300/40 flex items-center gap-1 text-xs font-bold text-slate-200 hover:text-white hover:bg-indigo-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-center">
            <h2 className="font-['Outfit'] font-extrabold text-base sm:text-xl text-white tracking-wide leading-tight">
              {isLandingPrompt ? `Landed on ${tile.name}!` : 'Property Details'}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white shadow transition-colors"
            aria-label="Close Property Details"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Compact Landscape Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-12 gap-3 items-stretch">
            {/* Left Mansion Card (5 cols even on mobile landscape) */}
            <div className="col-span-5 rounded-2xl bg-[#f1f5f9] p-2 flex flex-col justify-between shadow-inner border border-white">
              <div className="w-full h-24 sm:h-32 rounded-xl overflow-hidden relative">
                <PropertyMansionIllustration
                  colorHex={tile.colorHex || '#22c55e'}
                  houses={tile.houses}
                />
                {owner ? (
                  <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-amber-300">
                    Owner: {owner.name}
                  </span>
                ) : (
                  isPurchasableType && (
                    <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-emerald-600 text-[10px] font-bold text-white shadow">
                      FOR SALE
                    </span>
                  )
                )}
              </div>
              <div
                className="mt-1.5 py-1 px-2 rounded-lg text-center font-['Outfit'] font-bold text-white text-xs sm:text-sm shadow truncate"
                style={{ backgroundColor: tile.colorHex || '#1d4ed8' }}
              >
                {tile.name}
              </div>
              {/* 3 Green Houses + 1 Red Hotel Row */}
              <div className="mt-1.5 flex items-center justify-center gap-1.5">
                {[1, 2, 3].map((h) => (
                  <div
                    key={h}
                    className={`p-1 rounded-lg transition-transform ${
                      tile.houses >= h
                        ? 'bg-emerald-500 text-white scale-105 shadow'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                ))}
                <div
                  className={`p-1 rounded-lg transition-transform ${
                    tile.houses === 5
                      ? 'bg-red-600 text-white scale-110 shadow'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
            </div>

            {/* Right Rent Schedule Table (7 cols even on mobile landscape) */}
            <div className="col-span-7 rounded-2xl bg-[#f1f5f9] text-slate-900 p-2.5 sm:p-3.5 flex flex-col justify-between shadow-inner border border-white font-['Plus_Jakarta_Sans']">
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="flex items-center justify-between border-b border-slate-300/80 pb-1">
                  <span className="font-medium text-slate-700">Purchase Price</span>
                  <span className="font-extrabold text-slate-900 tabular-nums">
                    ₹ {displayPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                  <span className="font-medium text-slate-700">Rent</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹ {displayRent.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                  <span className="font-medium text-slate-700">Rent with 1 House</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹ {r1.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                  <span className="font-medium text-slate-700">Rent with 2 Houses</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹ {r2.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                  <span className="font-medium text-slate-700">Rent with 3 Houses</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹ {r3.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-0.5">
                  <span className="font-medium text-slate-700">Rent with 4 Houses</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹ {r4.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-semibold text-slate-800">Rent with Hotel</span>
                  <span className="font-extrabold text-slate-950 tabular-nums">
                    ₹ {rHotel.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Buttons matching screenshot */}
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {isOwner ? (
              <button
                onClick={() => onBuild(tile.id)}
                disabled={!canBuild}
                className="py-2.5 px-3 rounded-full bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 border-2 border-emerald-200/80 text-white font-['Outfit'] font-extrabold text-xs sm:text-base shadow-[0_6px_16px_rgba(16,185,129,0.45)] hover:brightness-110 disabled:opacity-45 transition-all whitespace-nowrap"
              >
                {tile.houses >= 5 ? 'Max Hotel' : `Build ₹ ${tile.houseCost}`}
              </button>
            ) : (
              <button
                onClick={() => onBuy(tile.id)}
                disabled={!canBuy}
                className="py-2.5 px-3 rounded-full bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 border-2 border-emerald-200/80 text-white font-['Outfit'] font-extrabold text-xs sm:text-base shadow-[0_6px_16px_rgba(16,185,129,0.45)] hover:brightness-110 disabled:opacity-45 transition-all whitespace-nowrap"
              >
                {tile.ownerId ? `Owned` : `Buy ₹ ${displayPrice}`}
              </button>
            )}

            <button
              onClick={() => onMortgage(tile.id)}
              disabled={!isOwner}
              className="py-2.5 px-3 rounded-full bg-gradient-to-b from-blue-500 via-blue-600 to-blue-800 border-2 border-blue-300/70 text-white font-['Outfit'] font-extrabold text-xs sm:text-base shadow-[0_6px_16px_rgba(37,99,235,0.45)] hover:brightness-110 disabled:opacity-45 flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{tile.isMortgaged ? 'Unmortgage' : 'Mortgage'}</span>
            </button>

            <button
              onClick={onClose}
              className="py-2.5 px-3 rounded-full bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 border-2 border-amber-200 text-stone-950 font-['Outfit'] font-black text-xs sm:text-base shadow-lg hover:brightness-110 flex items-center justify-center gap-1 transition-all whitespace-nowrap"
            >
              {isLandingPrompt ? (
                <>
                  <FastForward className="w-4 h-4" />
                  <span>Pass / Next</span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ChanceCardModal: React.FC<{
  card: { title: string; description: string; amount: number };
  onClose: () => void;
}> = ({ card, onClose }) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pt-6 pb-2 px-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[86vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#231d49] to-[#120e29] border-2 border-amber-400/60 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden text-center"
      >
        {/* Header with Back and Close */}
        <div className="shrink-0 flex items-center justify-between py-2.5 px-4 bg-gradient-to-r from-[#281e54] via-[#3a2c78] to-[#281e54] border-b border-indigo-300/25">
          <button
            onClick={onClose}
            className="px-2.5 py-1 rounded-full bg-[#1a1438] border border-indigo-300/40 flex items-center gap-1 text-xs font-bold text-slate-200 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <h2 className="font-['Outfit'] font-bold text-lg sm:text-xl text-white tracking-wide">
            {card.title || 'Chance'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white"
            aria-label="Close Chance Card"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
          {/* Glowing Golden Card Stack */}
          <div className="relative w-full max-w-xs my-1">
            <div className="absolute inset-0 -rotate-6 scale-95 rounded-2xl bg-gradient-to-b from-amber-200 to-amber-500 opacity-60 border-2 border-amber-100" />
            <div className="absolute inset-0 rotate-6 scale-95 rounded-2xl bg-gradient-to-b from-amber-200 to-amber-500 opacity-60 border-2 border-amber-100" />

            <div className="relative rounded-2xl bg-gradient-to-b from-[#fffbeb] via-[#fef3c7] to-[#fde68a] p-4 border-[3px] border-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.55)]">
              <div className="font-['Outfit'] font-black text-5xl sm:text-6xl text-red-600 drop-shadow-[0_3px_4px_rgba(0,0,0,0.25)] leading-none mb-2">
                ?
              </div>
              <p className="font-['Outfit'] font-bold text-base sm:text-lg text-stone-900">
                {card.description}
              </p>
              <p className="mt-1 font-['Outfit'] font-black text-xl sm:text-2xl text-stone-950 tabular-nums">
                {card.amount < 0 ? `₹ ${Math.abs(card.amount)}` : `+ ₹ ${card.amount}`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="mt-4 w-44 py-2.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 border-2 border-amber-100 text-stone-950 font-['Outfit'] font-black text-lg shadow-[0_6px_20px_rgba(245,158,11,0.5)] hover:brightness-110 transition-all"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export const MyProfileModal: React.FC<{
  playerName: string;
  level: number;
  xp: number;
  maxXp: number;
  coins: number;
  gems: number;
  matchesPlayed: number;
  winRate: number;
  isSignedIn: boolean;
  userEmail?: string | null;
  onUpdateName: (newName: string) => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onClose: () => void;
}> = ({
  playerName,
  level,
  xp,
  maxXp,
  coins,
  gems,
  matchesPlayed,
  winRate,
  isSignedIn,
  userEmail,
  onUpdateName,
  onGoogleSignIn,
  onGoogleSignOut,
  onClose,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(playerName);

  const handleSave = () => {
    if (draftName.trim()) {
      onUpdateName(draftName.trim().slice(0, 24));
    }
    setEditing(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pt-6 pb-2 px-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[86vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#231d49] to-[#120e29] border-2 border-amber-400/60 shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Pinned Header with clear Back button on Left AND red X Close button on Right */}
        <div className="shrink-0 flex items-center justify-between py-2.5 px-4 bg-gradient-to-r from-[#281e54] via-[#3a2c78] to-[#281e54] border-b border-indigo-300/25">
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-full bg-[#1a1438] border border-amber-400/50 flex items-center gap-1.5 text-xs font-extrabold text-amber-300 hover:bg-amber-400 hover:text-stone-950 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <h2 className="font-['Outfit'] font-bold text-lg sm:text-xl text-white">My Profile</h2>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white shadow transition-colors"
            aria-label="Close Profile"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Landscape-Compact Body (Always 12-column side-by-side layout on landscape screens) */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          <div className="grid grid-cols-12 gap-3 sm:gap-5 items-center">
            {/* Left Avatar Column (5 cols) */}
            <div className="col-span-5 flex flex-col items-center text-center">
              <div className="relative">
                <PlayerAvatarIllustration avatarId="sma" size="lg" borderColor="#fbbf24" />
                <button
                  onClick={() => setEditing(!editing)}
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white flex items-center justify-center text-stone-950 shadow"
                  aria-label="Edit Name"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>

              {editing ? (
                <div className="mt-2 flex items-center gap-1">
                  <input
                    type="text"
                    value={draftName}
                    maxLength={24}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="w-24 px-2 py-0.5 rounded-lg bg-indigo-950 border border-amber-400 text-white text-xs text-center"
                  />
                  <button
                    onClick={handleSave}
                    className="px-2 py-0.5 rounded-lg bg-amber-400 text-stone-950 font-bold text-xs"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <h3 className="mt-1.5 font-['Outfit'] font-extrabold text-lg sm:text-xl text-white">
                  {playerName}
                </h3>
              )}

              <p className="text-amber-400 font-['Outfit'] font-bold text-xs sm:text-sm">
                Lv. {level}
              </p>

              {/* Golden XP Bar */}
              <div className="mt-1.5 w-full max-w-[150px] h-3 rounded-full bg-[#15102c] border border-amber-400/50 p-0.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300"
                  style={{ width: `${Math.min(100, Math.round((xp / maxXp) * 100))}%` }}
                />
              </div>
              <p className="mt-0.5 text-[10px] font-semibold text-slate-300 tabular-nums">
                {xp.toLocaleString()} / {maxXp.toLocaleString()}
              </p>
            </div>

            {/* Right 2x2 Stats Cards matching screenshot (7 cols) */}
            <div className="col-span-7 grid grid-cols-2 gap-2 sm:gap-3">
              <div className="rounded-2xl bg-[#261f4d] border border-indigo-300/25 p-2.5 flex flex-col items-center text-center shadow">
                <Coins className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400 mb-0.5" />
                <span className="text-[10px] sm:text-xs text-slate-300">Total Coins</span>
                <span className="font-['Outfit'] font-extrabold text-sm sm:text-base text-white tabular-nums">
                  {coins.toLocaleString()}
                </span>
              </div>

              <div className="rounded-2xl bg-[#261f4d] border border-indigo-300/25 p-2.5 flex flex-col items-center text-center shadow">
                <Gem className="w-5 h-5 sm:w-6 sm:h-6 text-fuchsia-400 mb-0.5" />
                <span className="text-[10px] sm:text-xs text-slate-300">Total Gems</span>
                <span className="font-['Outfit'] font-extrabold text-sm sm:text-base text-white tabular-nums">
                  {gems.toLocaleString()}
                </span>
              </div>

              <div className="rounded-2xl bg-[#261f4d] border border-indigo-300/25 p-2.5 flex flex-col items-center text-center shadow">
                <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400 mb-0.5" />
                <span className="text-[10px] sm:text-xs text-slate-300">Matches</span>
                <span className="font-['Outfit'] font-extrabold text-sm sm:text-base text-white tabular-nums">
                  {matchesPlayed}
                </span>
              </div>

              <div className="rounded-2xl bg-[#261f4d] border border-indigo-300/25 p-2.5 flex flex-col items-center text-center shadow">
                <ThumbsUp className="w-5 h-5 sm:w-6 sm:h-6 text-amber-400 mb-0.5" />
                <span className="text-[10px] sm:text-xs text-slate-300">Win Rate</span>
                <span className="font-['Outfit'] font-extrabold text-sm sm:text-base text-amber-400 tabular-nums">
                  {winRate}%
                </span>
              </div>
            </div>
          </div>

          {/* Cloud Profile Sync + Close Action Row */}
          <div className="mt-3 pt-2.5 border-t border-indigo-300/20 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] text-slate-300">
              {isSignedIn
                ? `Cloud Synced (${userEmail || 'Verified Account'})`
                : 'Sync coins, gems & level to Cloud Firestore'}
            </div>
            <div className="flex items-center gap-2">
              {isSignedIn ? (
                <button
                  onClick={onGoogleSignOut}
                  className="px-3 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  onClick={onGoogleSignIn}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 text-xs font-extrabold flex items-center gap-1 shadow"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sync with Google</span>
                </button>
              )}

              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-extrabold flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close Profile</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const HomeLobbyModal: React.FC<{
  playerName: string;
  level?: number;
  coins: number;
  gems: number;
  roomId: string;
  isFullScreenHome?: boolean;
  onStartMode: (mode: 'online' | 'friends' | 'computer', customRoomId?: string) => void;
  onOpenProfile: () => void;
  onOpenAdmin: () => void;
  onClose: () => void;
}> = ({
  playerName,
  level = 24,
  coins,
  gems,
  roomId,
  isFullScreenHome = false,
  onStartMode,
  onOpenProfile,
  onOpenAdmin,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'home' | 'leaderboard' | 'inventory' | 'social'>(
    'home'
  );
  const [friendRoomCode, setFriendRoomCode] = useState(roomId);
  const [showFriendsInput, setShowFriendsInput] = useState(false);

  return (
    <div
      onClick={isFullScreenHome ? undefined : onClose}
      className={`fixed inset-0 z-40 flex items-center justify-center ${
        isFullScreenHome
          ? 'bg-gradient-to-b from-[#1e1042]/90 via-[#2a165e]/85 to-[#120929]/95 p-0'
          : 'bg-black/80 pt-6 pb-2 px-3'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${
          isFullScreenHome
            ? 'h-full flex flex-col justify-between'
            : 'max-w-2xl max-h-[88vh] rounded-3xl bg-gradient-to-b from-[#2e1c61] via-[#3b2175] to-[#170f36] border-2 border-amber-400/60 shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col'
        }`}
      >
        {/* Top Header Bar matching Reference Image Bottom-Left Home Screen */}
        <div className="shrink-0 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 bg-[#140c2e]/85 border-b border-white/10 backdrop-blur-md">
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 pr-3 pl-1 py-1 rounded-full bg-[#1f1542] border border-amber-400/60 hover:border-amber-300 shadow"
          >
            <PlayerAvatarIllustration avatarId="sma" size="sm" borderColor="#fbbf24" />
            <div className="text-left">
              <div className="font-['Outfit'] font-extrabold text-xs sm:text-sm text-white leading-tight">
                {playerName}
              </div>
              <div className="text-[10px] text-amber-300 font-bold">Lv. {level}</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0e0920] border border-amber-400/40">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-['Outfit'] font-bold text-xs text-white tabular-nums">
                {coins.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0e0920] border border-fuchsia-400/40">
              <Gem className="w-3.5 h-3.5 text-fuchsia-400" />
              <span className="font-['Outfit'] font-bold text-xs text-white tabular-nums">
                {gems.toLocaleString()}
              </span>
            </div>
            <a
              href="/Monopoly-Deluxe-3D.apk"
              download="Monopoly-Deluxe-3D.apk"
              className="px-2.5 py-1 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 border border-emerald-200 text-stone-950 font-['Outfit'] font-black text-xs shadow"
            >
              ⬇ APK
            </a>
            {!isFullScreenHome && (
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white"
                aria-label="Return to 3D Board"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Center Main Menu Content */}
        <div className="flex-1 overflow-y-auto px-4 py-2 flex flex-col items-center justify-center text-center relative">
          {activeTab === 'home' && (
            <div className="flex flex-col items-center justify-center max-w-xl w-full">
              <MonopolyLogoEmblem size="md" />

              {/* Golden Play Now Hero CTA Button */}
              <button
                onClick={() => {
                  onStartMode('online', roomId);
                  onClose();
                }}
                className="mt-3 px-9 py-2.5 sm:py-3 rounded-full bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-600 border-2 border-yellow-100 text-stone-950 font-['Outfit'] font-black text-lg sm:text-2xl shadow-[0_8px_25px_rgba(245,158,11,0.75)] hover:scale-105 active:scale-95 transition-transform flex items-center gap-2"
              >
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-stone-950" />
                <span>Play Now</span>
              </button>

              {showFriendsInput && (
                <div className="mt-2.5 flex items-center gap-2 bg-[#160f30] p-1.5 rounded-2xl border border-cyan-400/50">
                  <input
                    type="text"
                    value={friendRoomCode}
                    onChange={(e) => setFriendRoomCode(e.target.value.toUpperCase())}
                    placeholder="ROOM CODE"
                    className="px-3 py-1 rounded-xl bg-black/50 text-white font-mono text-xs w-32 text-center"
                  />
                  <button
                    onClick={() => {
                      onStartMode('friends', friendRoomCode || 'FRIENDS-01');
                      onClose();
                    }}
                    className="px-3.5 py-1 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs"
                  >
                    Start Room
                  </button>
                </div>
              )}

              {/* 3 Mode Cards matching Reference Photo (Play Online | Play with Friends | vs Computer) */}
              <div className="mt-3.5 grid grid-cols-3 gap-2.5 sm:gap-3.5 w-full max-w-md">
                <button
                  onClick={() => {
                    onStartMode('online', 'DELUXE-01');
                    onClose();
                  }}
                  className="p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-purple-600/85 to-indigo-900/95 border border-purple-300/50 hover:border-amber-300 flex flex-col items-center gap-1 shadow-lg hover:scale-105 transition-all"
                >
                  <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-purple-200" />
                  <span className="font-['Outfit'] font-bold text-xs sm:text-sm text-white">
                    Play Online
                  </span>
                </button>

                <button
                  onClick={() => setShowFriendsInput(!showFriendsInput)}
                  className="p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-cyan-600/85 to-blue-900/95 border border-cyan-300/50 hover:border-amber-300 flex flex-col items-center gap-1 shadow-lg hover:scale-105 transition-all"
                >
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-200" />
                  <span className="font-['Outfit'] font-bold text-xs sm:text-sm text-white">
                    Play with Friends
                  </span>
                </button>

                <button
                  onClick={() => {
                    onStartMode('computer', 'BOT-ARENA');
                    onClose();
                  }}
                  className="p-2.5 sm:p-3 rounded-2xl bg-gradient-to-b from-indigo-600/85 to-slate-900/95 border border-indigo-300/50 hover:border-amber-300 flex flex-col items-center gap-1 shadow-lg hover:scale-105 transition-all"
                >
                  <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-200" />
                  <span className="font-['Outfit'] font-bold text-xs sm:text-sm text-white">
                    vs Computer
                  </span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="w-full max-w-md space-y-1.5 text-left">
              <h3 className="font-['Outfit'] font-bold text-base sm:text-lg text-amber-300 text-center mb-2">
                Global Champions Leaderboard
              </h3>
              {[
                { rank: 1, name: 'Rahul', worth: '₹ 1.40M', wins: 312, avatar: 'rahul' },
                { rank: 2, name: playerName, worth: '₹ 1.25M', wins: 245, avatar: 'sma' },
                { rank: 3, name: 'Neha', worth: '₹ 980K', wins: 198, avatar: 'neha' },
                { rank: 4, name: 'Priya', worth: '₹ 870K', wins: 164, avatar: 'priya' },
              ].map((row) => (
                <div
                  key={row.rank}
                  className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-[#1c143b] border border-indigo-300/25"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-['Outfit'] font-black text-sm text-amber-400 w-5">
                      #{row.rank}
                    </span>
                    <PlayerAvatarIllustration avatarId={row.avatar} size="sm" />
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-white">{row.name}</div>
                      <div className="text-[10px] text-slate-400">{row.wins} Matches Won</div>
                    </div>
                  </div>
                  <span className="font-['Outfit'] font-extrabold text-xs sm:text-sm text-amber-300">
                    {row.worth}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="w-full max-w-md text-left">
              <h3 className="font-['Outfit'] font-bold text-base sm:text-lg text-amber-300 text-center mb-2">
                3D Pawn & Dice Collection
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { title: 'Crimson Royal Pawn', status: 'Equipped', color: '#ef4444' },
                  { title: 'Emerald Tycoon Pawn', status: 'Unlocked', color: '#22c55e' },
                  { title: 'Sapphire Crown Pawn', status: 'Unlocked', color: '#3b82f6' },
                  { title: '24K Gold Single Die', status: 'Equipped', color: '#eab308' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-2.5 rounded-2xl bg-[#1c143b] border border-indigo-300/30 flex flex-col justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full inline-block"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-bold text-xs text-white">{item.title}</span>
                    </div>
                    <span className="mt-1 text-[10px] text-emerald-400 font-semibold">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="w-full max-w-md space-y-2.5 text-center">
              <h3 className="font-['Outfit'] font-bold text-base sm:text-lg text-amber-300">
                Multiplayer Room & Architecture Hub
              </h3>
              <p className="text-xs text-slate-300">
                Active Socket.IO Room Code:{' '}
                <strong className="text-amber-300 font-mono">{roomId}</strong>
              </p>
              <button
                onClick={() => {
                  onOpenAdmin();
                }}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 font-['Outfit'] font-extrabold text-xs sm:text-sm shadow"
              >
                Open React Admin Panel & Unity 3D C# Source Code
              </button>
            </div>
          )}
        </div>

        {/* Bottom Nav Bar matching Reference Screenshot (Home, Leaderboard, Inventory, Social) */}
        <div className="shrink-0 grid grid-cols-4 bg-[#120c26]/95 border-t border-white/10">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
            { id: 'inventory', label: 'Inventory', icon: Sparkles },
            { id: 'social', label: 'Social', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`py-2 flex flex-col items-center gap-0.5 transition-colors ${
                  active
                    ? 'bg-gradient-to-t from-amber-500/25 to-transparent text-amber-300 border-t-2 border-amber-400'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-[11px] font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const DailySpinModal: React.FC<{
  onReward: (coinsDelta: number, gemsDelta: number, label: string) => void;
  onClose: () => void;
}> = ({ onReward, onClose }) => {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [resultText, setResultText] = useState<string | null>(null);

  const segments = [
    { label: '+25,000 Coins', coins: 25000, gems: 0, color: '#ef4444' },
    { label: '+120 Gems', coins: 0, gems: 120, color: '#8b5cf6' },
    { label: '+50,000 Coins', coins: 50000, gems: 0, color: '#f59e0b' },
    { label: '+250 Gems', coins: 0, gems: 250, color: '#10b981' },
    { label: '+100,000 Jackpot', coins: 100000, gems: 50, color: '#ec4899' },
    { label: '+15,000 Coins', coins: 15000, gems: 0, color: '#3b82f6' },
  ];

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setResultText(null);
    const chosenIdx = Math.floor(Math.random() * segments.length);
    const extraSpins = 360 * 5 + chosenIdx * 60;
    setRotation((prev) => prev + extraSpins);
    setTimeout(() => {
      setSpinning(false);
      const prize = segments[chosenIdx];
      setResultText(`You won ${prize.label}!`);
      onReward(prize.coins, prize.gems, prize.label);
    }, 2200);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pt-6 pb-2 px-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[86vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#231d49] to-[#120e29] border-2 border-amber-400/60 overflow-hidden text-center shadow-2xl"
      >
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#281e54] via-[#3a2c78] to-[#281e54] border-b border-indigo-300/25">
          <button
            onClick={onClose}
            className="px-2.5 py-1 rounded-full bg-[#1a1438] border border-indigo-300/40 flex items-center gap-1 text-xs font-bold text-slate-200 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <h2 className="font-['Outfit'] font-bold text-base sm:text-lg text-amber-300">
            Daily Fortune Spin
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40 sm:w-48 sm:h-48 mx-auto my-2">
            <div
              className="w-full h-full rounded-full border-4 border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.5)] overflow-hidden transition-transform duration-[2200ms] ease-out"
              style={{
                transform: `rotate(${rotation}deg)`,
                background:
                  'conic-gradient(#ef4444 0deg 60deg, #8b5cf6 60deg 120deg, #f59e0b 120deg 180deg, #10b981 180deg 240deg, #ec4899 240deg 300deg, #3b82f6 300deg 360deg)',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-12 h-12 rounded-full bg-amber-400 border-4 border-white shadow flex items-center justify-center font-['Outfit'] font-black text-stone-950 text-xs">
                SPIN
              </div>
            </div>
          </div>

          {resultText && (
            <p className="my-1 font-['Outfit'] font-bold text-sm sm:text-base text-emerald-400">
              {resultText}
            </p>
          )}

          <div className="mt-2 flex items-center gap-2.5 w-full">
            <button
              onClick={handleSpin}
              disabled={spinning}
              className="flex-1 py-2.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 text-stone-950 font-['Outfit'] font-black text-sm sm:text-base shadow-lg disabled:opacity-50"
            >
              {spinning ? 'Spinning Wheel...' : 'Spin Now'}
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-['Outfit'] font-bold text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TradeAndAssetsModal: React.FC<{
  mode: 'trade' | 'assets' | 'bank' | 'chat' | 'rewards' | 'missions' | 'events' | 'shop';
  tiles: BoardTile[];
  players: PlayerState[];
  currentPlayer: PlayerState;
  chatMessages: ChatMessage[];
  onSendChat: (text: string) => void;
  onExecuteTrade: (
    toPlayerId: string,
    offeredTileId: number | null,
    requestedTileId: number | null,
    cash: number
  ) => void;
  onSelectTileForDetails: (tile: BoardTile) => void;
  onClaimReward: (coins: number, gems: number, label: string) => void;
  onClose: () => void;
}> = ({
  mode,
  tiles,
  players,
  currentPlayer,
  chatMessages,
  onSendChat,
  onExecuteTrade,
  onSelectTileForDetails,
  onClaimReward,
  onClose,
}) => {
  const [targetPlayerId, setTargetPlayerId] = useState('p2');
  const [offeredTileId, setOfferedTileId] = useState<number | null>(null);
  const [requestedTileId, setRequestedTileId] = useState<number | null>(null);
  const [offeredCash, setOfferedCash] = useState(100);
  const [chatInput, setChatInput] = useState('');

  const myTiles = tiles.filter((t) => t.ownerId === currentPlayer.id);
  const theirTiles = tiles.filter((t) => t.ownerId === targetPlayerId);

  const titles: Record<typeof mode, string> = {
    trade: 'Player Property & Cash Trade',
    assets: 'Portfolio & Owned Real Estate Assets',
    bank: 'Imperial Monopoly Deluxe Bank',
    chat: 'Live Multiplayer Room Chat',
    rewards: 'Daily Login & VIP Rewards',
    missions: 'Daily City Tycoon Missions',
    events: 'Live Championship Events',
    shop: 'Monopoly Deluxe Treasury Shop',
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pt-6 pb-2 px-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[86vh] flex flex-col rounded-3xl bg-gradient-to-b from-[#231d49] to-[#120e29] border-2 border-amber-400/50 shadow-2xl overflow-hidden"
      >
        <div className="shrink-0 flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-[#281e54] via-[#3a2c78] to-[#281e54] border-b border-indigo-300/25">
          <button
            onClick={onClose}
            className="px-2.5 py-1 rounded-full bg-[#1a1438] border border-indigo-300/40 flex items-center gap-1 text-xs font-bold text-slate-200 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <h2 className="font-['Outfit'] font-bold text-base sm:text-lg text-white">
            {titles[mode]}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {mode === 'trade' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">
                  Select Trading Partner
                </label>
                <div className="flex gap-2">
                  {players
                    .filter((p) => p.id !== currentPlayer.id)
                    .map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setTargetPlayerId(p.id);
                          setRequestedTileId(null);
                        }}
                        className={`flex-1 py-1.5 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                          targetPlayerId === p.id
                            ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                            : 'bg-[#191336] border-white/10 text-slate-300'
                        }`}
                      >
                        <span>{p.name}</span>
                        <span className="text-[10px] opacity-80">(₹{p.cash})</span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">
                    Your Property to Offer
                  </label>
                  <select
                    value={offeredTileId ?? ''}
                    onChange={(e) =>
                      setOfferedTileId(e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#15102e] border border-indigo-400/30 text-xs text-white"
                  >
                    <option value="">-- None --</option>
                    {myTiles.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} (₹{t.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">
                    Partner Property Requested
                  </label>
                  <select
                    value={requestedTileId ?? ''}
                    onChange={(e) =>
                      setRequestedTileId(e.target.value ? Number(e.target.value) : null)
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[#15102e] border border-indigo-400/30 text-xs text-white"
                  >
                    <option value="">-- None --</option>
                    {theirTiles.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} (₹{t.price})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">
                  Cash Sweetener Offered: ₹ {offeredCash}
                </label>
                <input
                  type="range"
                  min={0}
                  max={Math.min(1000, currentPlayer.cash)}
                  step={50}
                  value={offeredCash}
                  onChange={(e) => setOfferedCash(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onExecuteTrade(targetPlayerId, offeredTileId, requestedTileId, offeredCash);
                    onClose();
                  }}
                  className="flex-1 py-2.5 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-stone-950 font-['Outfit'] font-black text-sm shadow-lg"
                >
                  Execute Instant Trade
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full bg-white/15 text-white font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {(mode === 'assets' || mode === 'bank') && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2 rounded-2xl bg-[#1a1438] border border-indigo-300/20">
                  <div className="text-[10px] text-slate-400">Liquid Cash</div>
                  <div className="font-['Outfit'] font-extrabold text-sm sm:text-base text-amber-400">
                    ₹ {currentPlayer.cash}
                  </div>
                </div>
                <div className="p-2 rounded-2xl bg-[#1a1438] border border-indigo-300/20">
                  <div className="text-[10px] text-slate-400">Owned Deeds</div>
                  <div className="font-['Outfit'] font-extrabold text-sm sm:text-base text-emerald-400">
                    {myTiles.length} Properties
                  </div>
                </div>
                <div className="p-2 rounded-2xl bg-[#1a1438] border border-indigo-300/20">
                  <div className="text-[10px] text-slate-400">Net Valuation</div>
                  <div className="font-['Outfit'] font-extrabold text-sm sm:text-base text-white">
                    ₹ {currentPlayer.displayNetWorth}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {tiles
                  .filter((t) => t.type === 'property' || t.type === 'utility')
                  .map((t) => {
                    const owner = players.find((p) => p.id === t.ownerId);
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          onClose();
                          onSelectTileForDetails(t);
                        }}
                        className="p-2 rounded-xl bg-[#191336] hover:bg-[#251c4d] border border-white/10 flex items-center justify-between text-left transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-6 rounded-sm shrink-0"
                            style={{ backgroundColor: t.colorHex || '#38bdf8' }}
                          />
                          <div className="truncate">
                            <div className="font-bold text-xs text-white truncate">{t.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {owner
                                ? `${owner.name} • ${t.houses === 5 ? 'Hotel' : `${t.houses}H`}`
                                : `Unowned • ₹${t.price}`}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {mode === 'chat' && (
            <div className="space-y-2.5">
              <div className="h-36 overflow-y-auto space-y-1.5 p-2.5 rounded-2xl bg-[#130e28] border border-white/10">
                {chatMessages.map((m) => (
                  <div key={m.id} className="text-xs flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-amber-300">{m.senderName}: </span>
                      <span className="text-slate-100">{m.text}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0">{m.timestamp}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && chatInput.trim()) {
                      onSendChat(chatInput);
                      setChatInput('');
                    }
                  }}
                  placeholder="Send message to room..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#130e28] border border-indigo-400/40 text-xs text-white"
                />
                <button
                  onClick={() => {
                    if (chatInput.trim()) {
                      onSendChat(chatInput);
                      setChatInput('');
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}

          {(mode === 'rewards' || mode === 'missions' || mode === 'events' || mode === 'shop') && (
            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  title: 'Daily VIP Treasury Chest',
                  desc: '+25,000 Coins & +50 Gems',
                  coins: 25000,
                  gems: 50,
                  icon: Gift,
                },
                {
                  title: 'Park Avenue Architect',
                  desc: '+40,000 Coins & +80 Gems',
                  coins: 40000,
                  gems: 80,
                  icon: CheckSquare,
                },
                {
                  title: 'Mumbai & Delhi Grand Prix',
                  desc: '+75,000 Coins & +150 Gems',
                  coins: 75000,
                  gems: 150,
                  icon: Calendar,
                },
                {
                  title: 'Tycoon Vault Bundle',
                  desc: '+150,000 Coins & +300 Gems',
                  coins: 150000,
                  gems: 300,
                  icon: ShoppingCart,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-2.5 rounded-2xl bg-[#1a1438] border border-indigo-300/25 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start gap-2">
                      <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-['Outfit'] font-bold text-xs text-white">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-slate-300">{item.desc}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onClaimReward(item.coins, item.gems, item.title);
                        onClose();
                      }}
                      className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 font-['Outfit'] font-extrabold text-xs shadow flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Claim Reward</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
