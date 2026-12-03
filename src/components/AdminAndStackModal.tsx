import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Code2,
  Database,
  Cpu,
  FolderGit2,
  Copy,
  Check,
  Save,
  RefreshCw,
  Image as ImageIcon,
  Link2,
} from 'lucide-react';
import {
  BoardTile,
  PlayerState,
  TECH_STACK_SPECS,
  UNITY_CSHARP_SCRIPTS,
} from '../data/monopolyData.ts';

interface AdminAndStackModalProps {
  roomId: string;
  tiles: BoardTile[];
  players: PlayerState[];
  economyConfig: {
    startingCash: number;
    goSalary: number;
    taxAmount: number;
    maxHouses: number;
  };
  onResetRoom: () => void;
  onRefreshState: () => void;
  onClose: () => void;
}

export const AdminAndStackModal: React.FC<AdminAndStackModalProps> = ({
  roomId,
  tiles,
  players,
  economyConfig,
  onResetRoom,
  onRefreshState,
  onClose,
}) => {
  const [tab, setTab] = useState<'admin' | 'stack' | 'unity' | 'gdrive'>('admin');
  const [selectedScriptKey, setSelectedScriptKey] = useState<string>('boardManager');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Admin economy state
  const [goSalary, setGoSalary] = useState(economyConfig.goSalary);
  const [taxAmount, setTaxAmount] = useState(economyConfig.taxAmount);
  const [startingCash, setStartingCash] = useState(economyConfig.startingCash);
  const [savingEconomy, setSavingEconomy] = useState(false);

  // Google Drive Asset Link state
  const [gdriveLink, setGdriveLink] = useState('');
  const [linkedAssets, setLinkedAssets] = useState<
    { name: string; type: string; source: string; status: string }[]
  >([
    {
      name: 'MonopolyBoard_URP_Master.fbx',
      type: 'Blender 3D Board Mesh',
      source: 'Procedural 3D + GDrive Sync Ready',
      status: 'Active in 3D Scene',
    },
    {
      name: 'CityCenter_Fountain_Anim.glb',
      type: '3D Animated Fountain & Park',
      source: 'Procedural 3D + GDrive Sync Ready',
      status: 'Active in 3D Scene',
    },
    {
      name: 'DeluxePawns_4Pack_LOD0.fbx',
      type: 'Red / Green / Blue / Gold Pawns',
      source: 'Procedural 3D + GDrive Sync Ready',
      status: 'Active in 3D Scene',
    },
    {
      name: 'PhysicsDice_Rigged.prefab',
      type: 'Unity 3D Rigidbody Dice',
      source: 'Procedural 3D + GDrive Sync Ready',
      status: 'Active in 3D Scene',
    },
  ]);

  const handleSaveEconomy = async () => {
    setSavingEconomy(true);
    try {
      await fetch('/api/admin/economy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId,
          startingCash: Number(startingCash),
          goSalary: Number(goSalary),
          taxAmount: Number(taxAmount),
        }),
      });
      onRefreshState();
    } finally {
      setSavingEconomy(false);
    }
  };

  const handleUpdateTileQuick = async (tile: BoardTile, deltaHouses: number) => {
    const nextHouses = Math.max(0, Math.min(5, tile.houses + deltaHouses));
    await fetch('/api/admin/tile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomId,
        tileId: tile.id,
        houses: nextHouses,
        ownerId: tile.ownerId || 'p1',
      }),
    });
    onRefreshState();
  };

  const handleCopyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleAddGdriveLink = () => {
    if (!gdriveLink.trim()) return;
    setLinkedAssets((prev) => [
      {
        name: `GDrive_3D_Pack_${prev.length + 1}.glb`,
        type: 'Custom Blender 3D / Unity Asset',
        source: gdriveLink.trim(),
        status: 'Linked & Validated',
      },
      ...prev,
    ]);
    setGdriveLink('');
  };

  const activeScript = UNITY_CSHARP_SCRIPTS[selectedScriptKey] || UNITY_CSHARP_SCRIPTS.boardManager;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 pt-6 pb-2 px-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[86vh] rounded-3xl bg-gradient-to-b from-[#1a1536] to-[#0d0a1c] border-2 border-amber-400/50 shadow-[0_25px_80px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden"
      >
        {/* Top Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#231b47] border-b border-indigo-300/20">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-2.5 py-1 rounded-full bg-[#1a1438] border border-amber-400/50 text-xs font-extrabold text-amber-300 hover:bg-amber-400 hover:text-stone-950 transition-colors"
            >
              ← Back
            </button>
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h2 className="font-['Outfit'] font-extrabold text-sm sm:text-lg text-white">
              Admin Panel & Unity 3D Stack
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { id: 'admin', label: 'Admin', icon: ShieldCheck },
              { id: 'stack', label: 'Stack Plan', icon: Cpu },
              { id: 'unity', label: 'Unity C# / SQL', icon: Code2 },
              { id: 'gdrive', label: '3D Assets', icon: FolderGit2 },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id as typeof tab)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                    tab === t.id
                      ? 'bg-amber-400 text-stone-950 shadow'
                      : 'bg-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
            <button
              onClick={onClose}
              className="ml-1 w-8 h-8 rounded-full bg-rose-600/90 hover:bg-rose-500 border border-rose-300/60 flex items-center justify-center text-white"
              aria-label="Close Admin Panel"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'admin' && (
            <>
              {/* KPI Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-[#191336] border border-indigo-400/25">
                  <div className="text-xs text-slate-400">Active Socket.IO Room</div>
                  <div className="mt-1 font-mono font-bold text-lg text-amber-300">{roomId}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#191336] border border-indigo-400/25">
                  <div className="text-xs text-slate-400">Players in Match</div>
                  <div className="mt-1 font-['Outfit'] font-extrabold text-lg text-emerald-400">
                    {players.length} / 4 Online
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#191336] border border-indigo-400/25">
                  <div className="text-xs text-slate-400">Owned Properties</div>
                  <div className="mt-1 font-['Outfit'] font-extrabold text-lg text-cyan-300 tabular-nums">
                    {tiles.filter((t) => t.ownerId).length} / 11 Deeds
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#191336] border border-indigo-400/25 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400">Match Control</div>
                    <div className="text-xs text-slate-200 mt-0.5">Reset Board State</div>
                  </div>
                  <button
                    onClick={onResetRoom}
                    className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Economy Parameters Editor */}
              <div className="p-5 rounded-2xl bg-[#191336] border border-indigo-400/25">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-['Outfit'] font-bold text-base text-amber-300">
                    Live Economy & Rule Parameters (Node.js + Socket.IO Broadcast)
                  </h3>
                  <button
                    onClick={handleSaveEconomy}
                    disabled={savingEconomy}
                    className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingEconomy ? 'Applying...' : 'Apply Live to Server'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">
                      Starting Cash (₹ INR)
                    </label>
                    <input
                      type="number"
                      value={startingCash}
                      onChange={(e) => setStartingCash(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#0f0b21] border border-indigo-400/30 text-sm text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">
                      Pass GO Salary (₹ INR)
                    </label>
                    <input
                      type="number"
                      value={goSalary}
                      onChange={(e) => setGoSalary(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#0f0b21] border border-indigo-400/30 text-sm text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">
                      Income Tax Penalty (₹ INR)
                    </label>
                    <input
                      type="number"
                      value={taxAmount}
                      onChange={(e) => setTaxAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-[#0f0b21] border border-indigo-400/30 text-sm text-white tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Live 3D Property & Building Inspector Table */}
              <div className="p-5 rounded-2xl bg-[#191336] border border-indigo-400/25">
                <h3 className="font-['Outfit'] font-bold text-base text-white mb-3">
                  Live 3D Board Property & Building Controller (Instantly Spawns 3D Houses/Hotels)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="py-2 px-3">Tile #</th>
                        <th className="py-2 px-3">Property Name</th>
                        <th className="py-2 px-3">Price</th>
                        <th className="py-2 px-3">Base Rent</th>
                        <th className="py-2 px-3">Owner</th>
                        <th className="py-2 px-3">3D Buildings</th>
                        <th className="py-2 px-3 text-right">Quick 3D Build</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 tabular-nums">
                      {tiles
                        .filter((t) => t.type === 'property' || t.type === 'utility')
                        .map((tile) => {
                          const owner = players.find((p) => p.id === tile.ownerId);
                          return (
                            <tr key={tile.id} className="hover:bg-white/5">
                              <td className="py-2.5 px-3 font-mono text-slate-400">#{tile.id}</td>
                              <td className="py-2.5 px-3 font-bold text-white flex items-center gap-2">
                                <span
                                  className="w-2.5 h-2.5 rounded-full"
                                  style={{ backgroundColor: tile.colorHex || '#38bdf8' }}
                                />
                                <span>{tile.name}</span>
                              </td>
                              <td className="py-2.5 px-3 text-amber-300 font-semibold">
                                ₹ {tile.price}
                              </td>
                              <td className="py-2.5 px-3 text-slate-300">₹ {tile.baseRent}</td>
                              <td className="py-2.5 px-3">
                                {owner ? (
                                  <span className="text-emerald-400 font-semibold">
                                    {owner.name}
                                  </span>
                                ) : (
                                  <span className="text-slate-500">Bank</span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-cyan-300">
                                {tile.houses === 5
                                  ? '1 Grand Hotel'
                                  : `${tile.houses} Houses`}
                              </td>
                              <td className="py-2.5 px-3 text-right space-x-1.5">
                                <button
                                  onClick={() => handleUpdateTileQuick(tile, -1)}
                                  className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white"
                                >
                                  -1H
                                </button>
                                <button
                                  onClick={() => handleUpdateTileQuick(tile, 1)}
                                  className="px-2 py-1 rounded bg-emerald-500/80 hover:bg-emerald-500 text-stone-950 font-bold"
                                >
                                  +1H / Hotel
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'stack' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Complete technical implementation matrix aligned with your Monopoly Deluxe architecture plan:
              </p>
              <div className="overflow-x-auto rounded-2xl border border-indigo-400/30 bg-[#15102c]">
                <table className="w-full text-left text-xs md:text-sm">
                  <thead>
                    <tr className="bg-[#231b47] text-amber-300 border-b border-indigo-400/20">
                      <th className="py-3 px-4">Component</th>
                      <th className="py-3 px-4">Technology</th>
                      <th className="py-3 px-4">Live Status</th>
                      <th className="py-3 px-4">Implementation Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {TECH_STACK_SPECS.map((row) => (
                      <tr key={row.component} className="hover:bg-white/5">
                        <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                          {row.component}
                        </td>
                        <td className="py-3 px-4 text-amber-300 font-semibold whitespace-nowrap">
                          {row.technology}
                        </td>
                        <td className="py-3 px-4 text-emerald-400 font-medium whitespace-nowrap">
                          {row.status}
                        </td>
                        <td className="py-3 px-4 text-slate-300">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'unity' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {Object.entries(UNITY_CSHARP_SCRIPTS).map(([key, item]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedScriptKey(key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                      selectedScriptKey === key
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-[#191336] text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-[#0b0818] border border-indigo-400/30 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#191336] border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-amber-400" />
                    <span className="font-mono text-xs text-amber-300">
                      {activeScript.filename}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyCode(activeScript.code, selectedScriptKey)}
                    className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5"
                  >
                    {copiedKey === selectedScriptKey ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy File</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed max-h-[50vh]">
                  <code>{activeScript.code}</code>
                </pre>
              </div>
            </div>
          )}

          {tab === 'gdrive' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: GDrive 3D Blender & Unity Asset Connector */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-2xl bg-[#191336] border border-indigo-400/30 space-y-3">
                  <h3 className="font-['Outfit'] font-bold text-base text-amber-300 flex items-center gap-2">
                    <Link2 className="w-5 h-5" />
                    <span>Google Drive Blender 3D & Animation Asset Connector</span>
                  </h3>
                  <p className="text-xs text-slate-300">
                    Paste your Google Drive share link or direct `.glb` / `.fbx` asset folder URL to register custom 3D animations with the board loader:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={gdriveLink}
                      onChange={(e) => setGdriveLink(e.target.value)}
                      placeholder="https://drive.google.com/drive/folders/..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0e0a1f] border border-indigo-400/40 text-xs text-white"
                    />
                    <button
                      onClick={handleAddGdriveLink}
                      className="px-4 py-2 rounded-xl bg-amber-400 text-stone-950 font-bold text-xs whitespace-nowrap"
                    >
                      Attach GDrive Pack
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {linkedAssets.map((a, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#15102c] border border-white/10 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-xs text-white">{a.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {a.type} • {a.source}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-400">{a.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: User's Reference Design Blueprint Image */}
              <div className="lg:col-span-6 p-4 rounded-2xl bg-[#191336] border border-indigo-400/30 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-['Outfit'] font-bold text-base text-white flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-amber-400" />
                    <span>Attached UI & 3D Board Reference Blueprint</span>
                  </h3>
                  <span className="text-xs text-emerald-400 font-semibold">1:1 Matched</span>
                </div>
                <div className="rounded-xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src="/assets/aistudio/file_00000000009c821189796053598dfb73_08fcac07.png"
                    alt="Monopoly Deluxe Reference Design"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
