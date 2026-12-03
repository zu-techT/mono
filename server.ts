import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_BOARD_TILES,
  INITIAL_PLAYERS,
  CHANCE_CARDS,
  BoardTile,
  PlayerState,
  ChatMessage,
  TradeProposal,
} from './src/data/monopolyData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface MultiplayerRoom {
  roomId: string;
  mode: 'online' | 'friends' | 'computer';
  status: 'active' | 'completed';
  currentTurnIndex: number;
  dice: [number, number];
  isRolling: boolean;
  tiles: BoardTile[];
  players: PlayerState[];
  logs: string[];
  chat: ChatMessage[];
  trades: TradeProposal[];
  lastCardDrawn: {
    id: string;
    deck: 'chance' | 'chest';
    title: string;
    description: string;
    amount: number;
  } | null;
  economyConfig: {
    startingCash: number;
    goSalary: number;
    taxAmount: number;
    maxHouses: number;
  };
  updatedAt: string;
}

const rooms = new Map<string, MultiplayerRoom>();

function formatNetWorth(cash: number, tiles: BoardTile[], playerId: string): string {
  const propVal = tiles
    .filter((t) => t.ownerId === playerId)
    .reduce((acc, t) => acc + t.price + t.houses * t.houseCost, 0);
  const totalInThousands = (cash + propVal) / 2; // Scale to match 1.25M / 980K display style
  if (totalInThousands >= 1000) {
    return `${(totalInThousands / 1000).toFixed(2)}M`;
  }
  return `${Math.max(100, Math.round(totalInThousands))}K`;
}

function createDefaultRoom(roomId: string, mode: 'online' | 'friends' | 'computer' = 'online'): MultiplayerRoom {
  const tiles = structuredClone(INITIAL_BOARD_TILES);
  const players = structuredClone(INITIAL_PLAYERS);
  return {
    roomId,
    mode,
    status: 'active',
    currentTurnIndex: 0,
    dice: [5, 0],
    isRolling: false,
    tiles,
    players,
    logs: [
      'Match started in Monopoly Deluxe 3D Arena!',
      'Sma owns Bandra Promenade, Marine Drive & Juhu Palace.',
      "It is Sma's turn to Roll Dice.",
    ],
    chat: [
      {
        id: 'm1',
        senderId: 'p2',
        senderName: 'Neha',
        text: 'Good luck everyone! Park Avenue is ready!',
        timestamp: '11:50',
      },
      {
        id: 'm2',
        senderId: 'p3',
        senderName: 'Rahul',
        text: 'Watch out for Cyber Towers rent!',
        timestamp: '11:51',
      },
    ],
    trades: [],
    lastCardDrawn: null,
    economyConfig: {
      startingCash: 2500,
      goSalary: 200,
      taxAmount: 200,
      maxHouses: 4,
    },
    updatedAt: new Date().toISOString(),
  };
}

// Seed default flagship room
rooms.set('DELUXE-01', createDefaultRoom('DELUXE-01', 'online'));

function calculateTileRent(tile: BoardTile): number {
  if (tile.isMortgaged || !tile.ownerId) return 0;
  switch (tile.houses) {
    case 0:
      return tile.baseRent;
    case 1:
      return tile.rent1House;
    case 2:
      return tile.rent2Houses;
    case 3:
      return tile.rent3Houses;
    case 4:
      return tile.rent4Houses;
    case 5:
      return tile.rentHotel;
    default:
      return tile.baseRent;
  }
}

function executeDiceRoll(room: MultiplayerRoom, playerId: string, forcedDice?: [number, number]) {
  const playerIndex = room.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) return;
  const player = room.players[playerIndex];

  const d1 = forcedDice ? forcedDice[0] : Math.floor(Math.random() * 6) + 1;
  room.dice = [d1, 0];
  room.lastCardDrawn = null;

  const totalSteps = d1;
  const oldPos = player.position;
  const newPos = (oldPos + totalSteps) % room.tiles.length;

  // Check if passed GO
  if (oldPos + totalSteps >= room.tiles.length) {
    player.cash += room.economyConfig.goSalary;
    room.logs.unshift(`${player.name} passed GO and collected ₹ ${room.economyConfig.goSalary}!`);
  }

  player.position = newPos;
  const landedTile = room.tiles[newPos];
  room.logs.unshift(`${player.name} rolled ${d1} and moved ${totalSteps} boxes to ${landedTile.name}.`);

  // Process tile landing
  if (landedTile.type === 'tax') {
    const tax = room.economyConfig.taxAmount;
    player.cash = Math.max(0, player.cash - tax);
    room.logs.unshift(`${player.name} paid ₹ ${tax} Income Tax.`);
  } else if (landedTile.type === 'parking' && landedTile.id === 10) {
    player.cash += 150;
    room.logs.unshift(`${player.name} won ₹ 150 Royal Jackpot bonus!`);
  } else if (landedTile.type === 'chance' || landedTile.type === 'chest') {
    const matchingCards = CHANCE_CARDS.filter((c) => c.deck === landedTile.type);
    const drawn = matchingCards[Math.floor(Math.random() * matchingCards.length)] || CHANCE_CARDS[0];
    room.lastCardDrawn = {
      id: drawn.id,
      deck: drawn.deck,
      title: drawn.title,
      description: drawn.description,
      amount: drawn.amount,
    };
    player.cash = Math.max(0, player.cash + drawn.amount);
    if (typeof drawn.moveToTile === 'number') {
      player.position = drawn.moveToTile;
    }
    const sign = drawn.amount >= 0 ? `received ₹ ${drawn.amount}` : `paid ₹ ${Math.abs(drawn.amount)}`;
    room.logs.unshift(`${player.name} drew ${drawn.title}: "${drawn.description}" (${sign}).`);
  } else if (
    (landedTile.type === 'property' || landedTile.type === 'utility') &&
    landedTile.ownerId &&
    landedTile.ownerId !== player.id &&
    !landedTile.isMortgaged
  ) {
    const owner = room.players.find((p) => p.id === landedTile.ownerId);
    if (owner) {
      const rent = calculateTileRent(landedTile);
      player.cash = Math.max(0, player.cash - rent);
      owner.cash += rent;
      room.logs.unshift(`${player.name} paid ₹ ${rent} rent to ${owner.name} for ${landedTile.name}!`);
    }
  } else if (
    (landedTile.type === 'property' || landedTile.type === 'utility') &&
    !landedTile.ownerId &&
    player.isBot &&
    player.cash >= landedTile.price
  ) {
    // Smart AI Bot auto-purchases unowned property if affordable
    player.cash -= landedTile.price;
    landedTile.ownerId = player.id;
    room.logs.unshift(`${player.name} bought ${landedTile.name} for ₹ ${landedTile.price}!`);
  }

  // Update net worth badges
  room.players.forEach((p) => {
    p.displayNetWorth = formatNetWorth(p.cash, room.tiles, p.id);
  });

  room.logs = room.logs.slice(0, 25);
  room.updatedAt = new Date().toISOString();
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' },
  });

  // REST API for React Admin Panel
  app.get('/api/admin/overview', (_req, res) => {
    const allRooms = Array.from(rooms.values());
    res.json({
      activeRoomsCount: allRooms.length,
      totalOnlinePlayers: allRooms.reduce((acc, r) => acc + r.players.length, 0),
      rooms: allRooms,
    });
  });

  app.post('/api/admin/economy', (req, res) => {
    const { roomId = 'DELUXE-01', startingCash, goSalary, taxAmount, maxHouses } = req.body;
    const room = rooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    if (typeof startingCash === 'number') room.economyConfig.startingCash = startingCash;
    if (typeof goSalary === 'number') room.economyConfig.goSalary = goSalary;
    if (typeof taxAmount === 'number') room.economyConfig.taxAmount = taxAmount;
    if (typeof maxHouses === 'number') room.economyConfig.maxHouses = maxHouses;
    room.logs.unshift(
      `Admin updated economy: GO Salary ₹${room.economyConfig.goSalary}, Tax ₹${room.economyConfig.taxAmount}.`
    );
    io.to(roomId).emit('room:state', room);
    return res.json({ ok: true, room });
  });

  app.post('/api/admin/tile', (req, res) => {
    const { roomId = 'DELUXE-01', tileId, price, baseRent, houses, ownerId } = req.body;
    const room = rooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    const tile = room.tiles.find((t) => t.id === Number(tileId));
    if (!tile) {
      return res.status(404).json({ error: 'Tile not found' });
    }
    if (typeof price === 'number') tile.price = price;
    if (typeof baseRent === 'number') tile.baseRent = baseRent;
    if (typeof houses === 'number') tile.houses = Math.max(0, Math.min(5, houses));
    if (ownerId !== undefined) tile.ownerId = ownerId || null;

    room.logs.unshift(`Admin updated tile ${tile.name} (Price: ₹${tile.price}, Houses: ${tile.houses}).`);
    io.to(roomId).emit('room:state', room);
    return res.json({ ok: true, tile });
  });

  // Socket.IO Real-Time Multiplayer Events
  io.on('connection', (socket) => {
    socket.on('room:join', ({ roomId = 'DELUXE-01', playerName, mode = 'online' }) => {
      if (!rooms.has(roomId)) {
        rooms.set(roomId, createDefaultRoom(roomId, mode));
      }
      const room = rooms.get(roomId)!;
      if (playerName && typeof playerName === 'string' && playerName.trim().length > 0) {
        room.players[0].name = playerName.trim().slice(0, 24);
      }
      socket.join(roomId);
      socket.emit('room:state', room);
    });

    socket.on('game:rollDice', ({ roomId = 'DELUXE-01', playerId = 'p1', forcedDice }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      executeDiceRoll(room, playerId, forcedDice);
      io.to(roomId).emit('room:state', room);
    });

    socket.on('game:buyProperty', ({ roomId = 'DELUXE-01', playerId = 'p1', tileId }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      const player = room.players.find((p) => p.id === playerId);
      const tile = room.tiles.find((t) => t.id === Number(tileId));
      if (!player || !tile) return;

      if (!tile.ownerId && (tile.type === 'property' || tile.type === 'utility') && player.cash >= tile.price) {
        player.cash -= tile.price;
        tile.ownerId = player.id;
        player.displayNetWorth = formatNetWorth(player.cash, room.tiles, player.id);
        room.logs.unshift(`${player.name} purchased ${tile.name} for ₹ ${tile.price}!`);
        io.to(roomId).emit('room:state', room);
      }
    });

    socket.on('game:buildHouse', ({ roomId = 'DELUXE-01', playerId = 'p1', tileId }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      const player = room.players.find((p) => p.id === playerId);
      const tile = room.tiles.find((t) => t.id === Number(tileId));
      if (!player || !tile) return;

      if (tile.ownerId === player.id && tile.type === 'property' && tile.houses < 5 && player.cash >= tile.houseCost) {
        player.cash -= tile.houseCost;
        tile.houses += 1;
        player.displayNetWorth = formatNetWorth(player.cash, room.tiles, player.id);
        const label = tile.houses === 5 ? 'a Grand Hotel' : `House #${tile.houses}`;
        room.logs.unshift(`${player.name} built ${label} on ${tile.name} for ₹ ${tile.houseCost}!`);
        io.to(roomId).emit('room:state', room);
      }
    });

    socket.on('game:mortgage', ({ roomId = 'DELUXE-01', playerId = 'p1', tileId }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      const player = room.players.find((p) => p.id === playerId);
      const tile = room.tiles.find((t) => t.id === Number(tileId));
      if (!player || !tile || tile.ownerId !== player.id) return;

      if (!tile.isMortgaged) {
        tile.isMortgaged = true;
        player.cash += tile.mortgageValue;
        room.logs.unshift(`${player.name} mortgaged ${tile.name} for ₹ ${tile.mortgageValue}.`);
      } else if (player.cash >= tile.mortgageValue) {
        tile.isMortgaged = false;
        player.cash -= tile.mortgageValue;
        room.logs.unshift(`${player.name} unmortgaged ${tile.name} for ₹ ${tile.mortgageValue}.`);
      }
      player.displayNetWorth = formatNetWorth(player.cash, room.tiles, player.id);
      io.to(roomId).emit('room:state', room);
    });

    socket.on('game:endTurn', ({ roomId = 'DELUXE-01' }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      room.currentTurnIndex = (room.currentTurnIndex + 1) % room.players.length;
      const nextPlayer = room.players[room.currentTurnIndex];
      room.logs.unshift(`Turn passed to ${nextPlayer.name}.`);
      io.to(roomId).emit('room:state', room);
    });

    socket.on('game:resetRoom', ({ roomId = 'DELUXE-01', mode = 'online' }) => {
      const freshRoom = createDefaultRoom(roomId, mode);
      rooms.set(roomId, freshRoom);
      io.to(roomId).emit('room:state', freshRoom);
    });

    socket.on('chat:send', ({ roomId = 'DELUXE-01', senderId = 'p1', senderName = 'Sma', text }) => {
      const room = rooms.get(roomId);
      if (!room || !text || typeof text !== 'string') return;
      const cleanText = text.trim().slice(0, 140);
      if (!cleanText) return;
      const now = new Date();
      const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      room.chat.push({
        id: `msg_${Date.now()}`,
        senderId,
        senderName: senderName.slice(0, 24),
        text: cleanText,
        timestamp,
      });
      room.chat = room.chat.slice(-40);
      io.to(roomId).emit('room:state', room);
    });

    socket.on('trade:execute', ({ roomId = 'DELUXE-01', fromPlayerId, toPlayerId, offeredTileId, requestedTileId, offeredCash = 0 }) => {
      const room = rooms.get(roomId);
      if (!room) return;
      const fromPlayer = room.players.find((p) => p.id === fromPlayerId);
      const toPlayer = room.players.find((p) => p.id === toPlayerId);
      if (!fromPlayer || !toPlayer) return;

      const offeredTile = room.tiles.find((t) => t.id === Number(offeredTileId));
      const requestedTile = room.tiles.find((t) => t.id === Number(requestedTileId));

      if (offeredTile && offeredTile.ownerId === fromPlayer.id) {
        offeredTile.ownerId = toPlayer.id;
      }
      if (requestedTile && requestedTile.ownerId === toPlayer.id) {
        requestedTile.ownerId = fromPlayer.id;
      }
      const cashDelta = Math.max(0, Math.min(fromPlayer.cash, Number(offeredCash) || 0));
      fromPlayer.cash -= cashDelta;
      toPlayer.cash += cashDelta;

      fromPlayer.displayNetWorth = formatNetWorth(fromPlayer.cash, room.tiles, fromPlayer.id);
      toPlayer.displayNetWorth = formatNetWorth(toPlayer.cash, room.tiles, toPlayer.id);

      room.logs.unshift(
        `Trade completed between ${fromPlayer.name} and ${toPlayer.name}!`
      );
      io.to(roomId).emit('room:state', room);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Monopoly Deluxe 3D Server + Socket.IO running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
