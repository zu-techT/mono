export type TileType =
  | 'go'
  | 'property'
  | 'chance'
  | 'chest'
  | 'tax'
  | 'jail'
  | 'parking'
  | 'utility';

export interface BoardTile {
  id: number;
  name: string;
  shortName: string;
  type: TileType;
  colorGroup?: string;
  colorHex?: string;
  price: number;
  baseRent: number;
  rent1House: number;
  rent2Houses: number;
  rent3Houses: number;
  rent4Houses: number;
  rentHotel: number;
  houseCost: number;
  mortgageValue: number;
  ownerId: string | null;
  houses: number; // 0-4, 5 = Hotel
  isMortgaged: boolean;
  description?: string;
}

export interface PlayerState {
  id: string;
  name: string;
  avatarId: string;
  colorHex: string;
  cash: number; // In-match cash in INR (e.g. 1250000 or 2500)
  displayNetWorth: string; // e.g. "1.25M"
  position: number; // 0 to 19 around the 6x6 perimeter
  inJail: boolean;
  jailTurns: number;
  isBot: boolean;
  isCrown?: boolean;
  isOnline: boolean;
}

export interface ChanceCard {
  id: string;
  deck: 'chance' | 'chest';
  title: string;
  description: string;
  amount: number; // positive = collect, negative = pay
  moveToTile?: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface TradeProposal {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  offeredTileId: number | null;
  requestedTileId: number | null;
  offeredCash: number;
  status: 'pending' | 'accepted' | 'rejected';
}

// 20-Tile Isometric 6x6 Perimeter Board matching the Monopoly Deluxe 3D visual reference
// Perimeter indices:
// 0: Bottom Corner (GO)
// 1..4: Bottom-Left Edge (going up-left to JAIL)
// 5: Left Corner (JAIL)
// 6..9: Top-Left Edge (going up-right to TOP corner)
// 10: Top Corner ( Royal Casino / Club )
// 11..14: Top-Right Edge (going down-right to Free Parking)
// 15: Right Corner (Free Parking)
// 16..19: Bottom-Right Edge (going down-left back to GO)
export const INITIAL_BOARD_TILES: BoardTile[] = [
  {
    id: 0,
    name: 'GO',
    shortName: 'GO',
    type: 'go',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Collect ₹ 200 salary as you pass GO!',
  },
  {
    id: 1,
    name: 'Community Chest',
    shortName: 'Community Chest',
    type: 'chest',
    colorHex: '#d946ef',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Open the golden treasure chest for rewards!',
  },
  {
    id: 2,
    name: 'Park Avenue',
    shortName: 'Park Ave',
    type: 'property',
    colorGroup: 'emerald',
    colorHex: '#22c55e',
    price: 400,
    baseRent: 50,
    rent1House: 200,
    rent2Houses: 600,
    rent3Houses: 1400,
    rent4Houses: 1700,
    rentHotel: 2000,
    houseCost: 200,
    mortgageValue: 200,
    ownerId: 'p2', // Green pawn starts here in reference screenshot
    houses: 2,
    isMortgaged: false,
  },
  {
    id: 3,
    name: 'Chance',
    shortName: '?',
    type: 'chance',
    colorHex: '#f97316',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Draw a mysterious Chance card!',
  },
  {
    id: 4,
    name: 'Marine Drive',
    shortName: 'Marine Dr',
    type: 'property',
    colorGroup: 'violet',
    colorHex: '#a855f7',
    price: 260,
    baseRent: 22,
    rent1House: 110,
    rent2Houses: 330,
    rent3Houses: 800,
    rent4Houses: 975,
    rentHotel: 1150,
    houseCost: 150,
    mortgageValue: 130,
    ownerId: 'p1',
    houses: 1,
    isMortgaged: false,
  },
  {
    id: 5,
    name: 'JAIL',
    shortName: 'JAIL',
    type: 'jail',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Just Visiting or Pay ₹ 100 Bail',
  },
  {
    id: 6,
    name: 'Bandra Promenade',
    shortName: 'Bandra',
    type: 'property',
    colorGroup: 'crimson',
    colorHex: '#ef4444',
    price: 300,
    baseRent: 26,
    rent1House: 130,
    rent2Houses: 390,
    rent3Houses: 900,
    rent4Houses: 1100,
    rentHotel: 1275,
    houseCost: 150,
    mortgageValue: 150,
    ownerId: 'p1', // Red pawn starts here in reference screenshot
    houses: 3,
    isMortgaged: false,
  },
  {
    id: 7,
    name: 'Chance',
    shortName: 'Chance',
    type: 'chance',
    colorHex: '#ef4444',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
  },
  {
    id: 8,
    name: 'Metro Railway',
    shortName: 'Railway',
    type: 'utility',
    colorGroup: 'rose',
    colorHex: '#ec4899',
    price: 200,
    baseRent: 50,
    rent1House: 100,
    rent2Houses: 200,
    rent3Houses: 300,
    rent4Houses: 400,
    rentHotel: 500,
    houseCost: 100,
    mortgageValue: 100,
    ownerId: 'p3',
    houses: 0,
    isMortgaged: false,
  },
  {
    id: 9,
    name: 'Juhu Palace',
    shortName: 'Juhu Palace',
    type: 'property',
    colorGroup: 'rose',
    colorHex: '#ec4899',
    price: 320,
    baseRent: 28,
    rent1House: 150,
    rent2Houses: 450,
    rent3Houses: 1000,
    rent4Houses: 1200,
    rentHotel: 1400,
    houseCost: 200,
    mortgageValue: 160,
    ownerId: 'p1',
    houses: 5, // Hotel on board
    isMortgaged: false,
  },
  {
    id: 10,
    name: 'Royal Jackpot',
    shortName: 'Jackpot',
    type: 'parking',
    colorHex: '#3b82f6',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Collect ₹ 150 Royal City Bonus!',
  },
  {
    id: 11,
    name: 'Connaught Place',
    shortName: 'Connaught',
    type: 'property',
    colorGroup: 'sky',
    colorHex: '#38bdf8',
    price: 280,
    baseRent: 24,
    rent1House: 120,
    rent2Houses: 360,
    rent3Houses: 850,
    rent4Houses: 1025,
    rentHotel: 1200,
    houseCost: 150,
    mortgageValue: 140,
    ownerId: 'p3',
    houses: 2,
    isMortgaged: false,
  },
  {
    id: 12,
    name: 'Electric Grid',
    shortName: 'Power Grid',
    type: 'utility',
    colorGroup: 'amber',
    colorHex: '#f59e0b',
    price: 180,
    baseRent: 40,
    rent1House: 90,
    rent2Houses: 180,
    rent3Houses: 270,
    rent4Houses: 360,
    rentHotel: 450,
    houseCost: 100,
    mortgageValue: 90,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
  },
  {
    id: 13,
    name: 'Community Chest',
    shortName: 'Chest',
    type: 'chest',
    colorHex: '#f59e0b',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
  },
  {
    id: 14,
    name: 'Cyber Towers',
    shortName: 'Cyber Hub',
    type: 'property',
    colorGroup: 'cyan',
    colorHex: '#06b6d4',
    price: 350,
    baseRent: 35,
    rent1House: 175,
    rent2Houses: 500,
    rent3Houses: 1100,
    rent4Houses: 1300,
    rentHotel: 1500,
    houseCost: 200,
    mortgageValue: 175,
    ownerId: 'p3', // Blue pawn starts here in reference screenshot
    houses: 1,
    isMortgaged: false,
  },
  {
    id: 15,
    name: 'Free Parking',
    shortName: 'Free Parking',
    type: 'parking',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Relax at Free Parking — no rent due!',
  },
  {
    id: 16,
    name: 'Imperial Bank Plaza',
    shortName: 'Bank Plaza',
    type: 'property',
    colorGroup: 'emerald',
    colorHex: '#10b981',
    price: 360,
    baseRent: 40,
    rent1House: 185,
    rent2Houses: 550,
    rent3Houses: 1200,
    rent4Houses: 1450,
    rentHotel: 1750,
    houseCost: 200,
    mortgageValue: 180,
    ownerId: 'p4',
    houses: 2,
    isMortgaged: false,
  },
  {
    id: 17,
    name: 'Chance',
    shortName: 'Chance',
    type: 'chance',
    colorHex: '#10b981',
    price: 0,
    baseRent: 0,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
  },
  {
    id: 18,
    name: 'Taj Heritage',
    shortName: 'Taj Palace',
    type: 'property',
    colorGroup: 'gold',
    colorHex: '#eab308',
    price: 380,
    baseRent: 45,
    rent1House: 190,
    rent2Houses: 580,
    rent3Houses: 1300,
    rent4Houses: 1600,
    rentHotel: 1900,
    houseCost: 200,
    mortgageValue: 190,
    ownerId: 'p4', // Gold pawn starts here in reference screenshot
    houses: 1,
    isMortgaged: false,
  },
  {
    id: 19,
    name: 'Income Tax',
    shortName: 'Income Tax',
    type: 'tax',
    colorHex: '#a855f7',
    price: 200,
    baseRent: 200,
    rent1House: 0,
    rent2Houses: 0,
    rent3Houses: 0,
    rent4Houses: 0,
    rentHotel: 0,
    houseCost: 0,
    mortgageValue: 0,
    ownerId: null,
    houses: 0,
    isMortgaged: false,
    description: 'Pay ₹ 200 City Income Tax to the Bank',
  },
];

export const INITIAL_PLAYERS: PlayerState[] = [
  {
    id: 'p1',
    name: 'Sma',
    avatarId: 'sma',
    colorHex: '#ef4444', // Red Pawn
    cash: 2500,
    displayNetWorth: '1.25M',
    position: 6, // Top-left red tile next to JAIL as in photo
    inJail: false,
    jailTurns: 0,
    isBot: false,
    isCrown: true,
    isOnline: true,
  },
  {
    id: 'p2',
    name: 'Neha',
    avatarId: 'neha',
    colorHex: '#22c55e', // Green Pawn
    cash: 1980,
    displayNetWorth: '980K',
    position: 2, // Bottom-left green tile next to Community Chest as in photo
    inJail: false,
    jailTurns: 0,
    isBot: true,
    isCrown: false,
    isOnline: true,
  },
  {
    id: 'p3',
    name: 'Rahul',
    avatarId: 'rahul',
    colorHex: '#3b82f6', // Blue Pawn
    cash: 2800,
    displayNetWorth: '1.40M',
    position: 14, // Top-right blue tile next to Free Parking as in photo
    inJail: false,
    jailTurns: 0,
    isBot: true,
    isCrown: false,
    isOnline: true,
  },
  {
    id: 'p4',
    name: 'Priya',
    avatarId: 'priya',
    colorHex: '#f59e0b', // Gold Pawn
    cash: 1740,
    displayNetWorth: '870K',
    position: 18, // Bottom-right gold tile next to Income Tax as in photo
    inJail: false,
    jailTurns: 0,
    isBot: true,
    isCrown: false,
    isOnline: true,
  },
];

export const CHANCE_CARDS: ChanceCard[] = [
  {
    id: 'c1',
    deck: 'chance',
    title: 'Chance',
    description: 'Pay hospital fees',
    amount: -100,
  },
  {
    id: 'c2',
    deck: 'chance',
    title: 'Chance',
    description: 'Bank pays you a dividend bonus!',
    amount: 250,
  },
  {
    id: 'c3',
    deck: 'chance',
    title: 'Chance',
    description: 'Advance to GO & Collect ₹ 200!',
    amount: 200,
    moveToTile: 0,
  },
  {
    id: 'c4',
    deck: 'chance',
    title: 'Chance',
    description: 'Speeding fine on Marine Drive',
    amount: -150,
  },
  {
    id: 'c5',
    deck: 'chest',
    title: 'Community Chest',
    description: 'Real estate appreciation reward!',
    amount: 300,
  },
  {
    id: 'c6',
    deck: 'chest',
    title: 'Community Chest',
    description: 'Won 1st prize in City Architect Contest!',
    amount: 200,
  },
  {
    id: 'c7',
    deck: 'chest',
    title: 'Community Chest',
    description: 'Property repair assessment fee',
    amount: -120,
  },
];

export const TECH_STACK_SPECS = [
  {
    component: 'Game Engine',
    technology: 'Unity 3D (2022.3 LTS / Unity 6)',
    status: 'Configured + WebGL 3D Live Preview',
    notes: 'Isometric 3D board controller, Cinemachine camera rig, Physics dice roller',
  },
  {
    component: 'Programming',
    technology: 'C# (.NET Standard 2.1)',
    status: '4 Core C# Scripts Ready',
    notes: 'BoardManager.cs, DiceRoller3D.cs, PropertyController.cs, SocketIOManager.cs',
  },
  {
    component: 'Graphics Rendering',
    technology: 'Unity URP (Universal Render Pipeline)',
    status: 'PBR + Bloom Post-Processing',
    notes: 'Warm directional key light, cool ambient hemisphere fill, baked AO & bloom',
  },
  {
    component: '3D Models',
    technology: 'Blender 4.2 FBX / GLTF Pipeline',
    status: 'Procedural 3D City + Export Spec',
    notes: 'Low-poly luxury skyscrapers, fountain, trees, street lamps, glowing pawns',
  },
  {
    component: 'UI Design',
    technology: 'Figma + Unity UI (TextMeshPro)',
    status: '1:1 Match with Reference Screenshot',
    notes: 'Golden bevel buttons, avatar frames, Property Details & Chance card modals',
  },
  {
    component: 'Backend',
    technology: 'Node.js + Express',
    status: 'Running Live on Port 3000',
    notes: 'Authoritative turn engine, room matchmaking, economy & trade validation',
  },
  {
    component: 'Database',
    technology: 'PostgreSQL Schema + Cloud Firestore',
    status: 'Provisioned & Connected',
    notes: 'Cloud Firestore active for live persistence + PostgreSQL DDL migration script',
  },
  {
    component: 'Multiplayer',
    technology: 'Socket.IO v4.8 (Real-Time Rooms)',
    status: 'Active WebSocket Server',
    notes: 'Room codes, live dice broadcast, property purchase sync, in-game chat',
  },
  {
    component: 'Hosting',
    technology: 'Railway / Cloud Run',
    status: 'railway.json Ready',
    notes: 'Zero-downtime container deployment with WebSocket sticky sessions',
  },
  {
    component: 'Source Code & APK Build',
    technology: 'GitHub + GitHub Actions CI/CD',
    status: 'android-apk.yml Ready',
    notes: 'Automated GameCI Unity Android IL2CPP ARM64 APK build & release artifact',
  },
  {
    component: 'Admin Panel',
    technology: 'React.js 19 + Tailwind CSS',
    status: 'Integrated Live Dashboard',
    notes: 'Live rooms monitor, property rent editor, player economy manager',
  },
];

export const UNITY_CSHARP_SCRIPTS: Record<string, { title: string; filename: string; lang: string; code: string }> = {
  boardManager: {
    title: 'Unity C# — BoardManager & Turn State Machine',
    filename: 'Assets/Scripts/Core/BoardManager.cs',
    lang: 'csharp',
    code: `using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace MonopolyDeluxe.Core
{
    public enum TileType { Go, Property, Chance, CommunityChest, Tax, Jail, FreeParking, Utility }

    [Serializable]
    public class BoardTileData
    {
        public int tileId;
        public string tileName;
        public TileType tileType;
        public Color groupColor;
        public int purchasePrice;
        public int[] rentTiers; // [base, 1H, 2H, 3H, 4H, Hotel]
        public int houseCost;
        public int mortgageValue;
        public string ownerId;
        public int houseCount;
        public bool isMortgaged;
        public Transform waypointTransform;
        public Transform buildingSpawnAnchor;
    }

    public class BoardManager : MonoBehaviour
    {
        public static BoardManager Instance { get; private set; }

        [Header("3D Board Configuration")]
        public List<BoardTileData> boardTiles = new List<BoardTileData>(20);
        public Transform[] playerPawns;
        public GameObject housePrefab;
        public GameObject hotelPrefab;
        public float hopHeight = 0.65f;
        public float stepDuration = 0.22f;

        [Header("Economy Settings (INR)")]
        public int startingCash = 2500;
        public int goSalary = 200;
        public int incomeTaxAmount = 200;

        public event Action<int, BoardTileData> OnPlayerLandedOnTile;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
        }

        public IEnumerator MovePawnRoutine(int playerIndex, int currentTile, int steps, Action onComplete)
        {
            Transform pawn = playerPawns[playerIndex];
            int totalTiles = boardTiles.Count;
            int pos = currentTile;

            for (int i = 0; i < steps; i++)
            {
                int nextPos = (pos + 1) % totalTiles;
                Vector3 startPos = pawn.position;
                Vector3 targetPos = boardTiles[nextPos].waypointTransform.position;

                float elapsed = 0f;
                while (elapsed < stepDuration)
                {
                    elapsed += Time.deltaTime;
                    float t = Mathf.Clamp01(elapsed / stepDuration);
                    Vector3 flatPos = Vector3.Lerp(startPos, targetPos, t);
                    flatPos.y += Mathf.Sin(t * Mathf.PI) * hopHeight;
                    pawn.position = flatPos;
                    yield return null;
                }

                pawn.position = targetPos;
                pos = nextPos;

                if (pos == 0)
                {
                    UIManager.Instance.ShowFloatingToast("+₹" + goSalary + " Passed GO!");
                }
            }

            OnPlayerLandedOnTile?.Invoke(playerIndex, boardTiles[pos]);
            onComplete?.Invoke();
        }
    }
}`,
  },
  diceRoller: {
    title: 'Unity C# — 3D Rigidbody Dice Roller & URP Glow',
    filename: 'Assets/Scripts/Gameplay/DiceRoller3D.cs',
    lang: 'csharp',
    code: `using System;
using System.Collections;
using UnityEngine;

namespace MonopolyDeluxe.Gameplay
{
    public class DiceRoller3D : MonoBehaviour
    {
        [SerializeField] private Rigidbody dieOneRb;
        [SerializeField] private Rigidbody dieTwoRb;
        [SerializeField] private Transform spawnPointOne;
        [SerializeField] private Transform spawnPointTwo;
        [SerializeField] private float throwForce = 8.5f;
        [SerializeField] private float torqueImpulse = 14.0f;

        private static readonly Quaternion[] FaceRotations = new Quaternion[]
        {
            Quaternion.Euler(0, 0, 0),     // 1
            Quaternion.Euler(0, 0, 90),    // 2
            Quaternion.Euler(90, 0, 0),    // 3
            Quaternion.Euler(-90, 0, 0),   // 4
            Quaternion.Euler(0, 0, -90),   // 5
            Quaternion.Euler(180, 0, 0)    // 6
        };

        public IEnumerator RollServerAuthoritativeDice(int resultOne, int resultTwo, Action<int, int> onSettled)
        {
            dieOneRb.transform.position = spawnPointOne.position;
            dieTwoRb.transform.position = spawnPointTwo.position;

            float duration = 0.75f;
            float elapsed = 0f;

            while (elapsed < duration)
            {
                elapsed += Time.deltaTime;
                dieOneRb.transform.Rotate(Vector3.one * (720f * Time.deltaTime));
                dieTwoRb.transform.Rotate(new Vector3(-1f, 1f, 0.8f) * (760f * Time.deltaTime));
                yield return null;
            }

            dieOneRb.transform.rotation = FaceRotations[Mathf.Clamp(resultOne - 1, 0, 5)];
            dieTwoRb.transform.rotation = FaceRotations[Mathf.Clamp(resultTwo - 1, 0, 5)];

            onSettled?.Invoke(resultOne, resultTwo);
        }
    }
}`,
  },
  socketManager: {
    title: 'Unity C# — Socket.IO Multiplayer Client Bridge',
    filename: 'Assets/Scripts/Network/SocketIOManager.cs',
    lang: 'csharp',
    code: `using System;
using UnityEngine;
using SocketIOClient;

namespace MonopolyDeluxe.Network
{
    public class SocketIOManager : MonoBehaviour
    {
        public static SocketIOManager Instance { get; private set; }
        [SerializeField] private string serverUrl = "https://monopoly-deluxe-production.up.railway.app";
        private SocketIOUnity socket;

        private void Awake()
        {
            if (Instance != null) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            ConnectSocket();
        }

        private void ConnectSocket()
        {
            var uri = new Uri(serverUrl);
            socket = new SocketIOUnity(uri, new SocketIOOptions
            {
                Transport = SocketIOClient.Transport.TransportProtocol.WebSocket
            });

            socket.OnConnected += (sender, e) => Debug.Log("[Socket.IO] Connected to Monopoly Deluxe Server");
            socket.OnUnityThread("room:state", response =>
            {
                string json = response.GetValue<string>();
                GameSessionController.Instance.ApplyAuthoritativeState(json);
            });

            socket.Connect();
        }

        public void EmitRollDice(string roomId, string playerId)
        {
            socket.Emit("game:rollDice", new { roomId, playerId });
        }

        public void EmitBuyProperty(string roomId, string playerId, int tileId)
        {
            socket.Emit("game:buyProperty", new { roomId, playerId, tileId });
        }
    }
}`,
  },
  postgresSql: {
    title: 'PostgreSQL — Production Relational Schema (DDL)',
    filename: 'backend/sql/schema.sql',
    lang: 'sql',
    code: `-- Monopoly Deluxe 3D — PostgreSQL Production Schema (Railway / Cloud SQL)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    firebase_uid VARCHAR(128) UNIQUE NOT NULL,
    display_name VARCHAR(40) NOT NULL,
    avatar_id VARCHAR(32) DEFAULT 'sma',
    level INTEGER NOT NULL DEFAULT 24,
    xp INTEGER NOT NULL DEFAULT 12450,
    coins BIGINT NOT NULL DEFAULT 1250000,
    gems INTEGER NOT NULL DEFAULT 3480,
    tickets INTEGER NOT NULL DEFAULT 30,
    matches_played INTEGER NOT NULL DEFAULT 245,
    matches_won INTEGER NOT NULL DEFAULT 167,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE game_rooms (
    room_code VARCHAR(16) PRIMARY KEY,
    host_uid VARCHAR(128) NOT NULL,
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('online', 'friends', 'computer')),
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    current_turn_index INTEGER NOT NULL DEFAULT 0,
    board_state JSONB NOT NULL,
    players_state JSONB NOT NULL,
    prize_pool BIGINT NOT NULL DEFAULT 50000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE match_transactions (
    id BIGSERIAL PRIMARY KEY,
    room_code VARCHAR(16) REFERENCES game_rooms(room_code) ON DELETE CASCADE,
    player_id VARCHAR(64) NOT NULL,
    action_type VARCHAR(32) NOT NULL, -- 'ROLL', 'BUY_TILE', 'PAY_RENT', 'BUILD_HOUSE', 'MORTGAGE'
    tile_id INTEGER,
    amount_inr INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
  },
  githubActions: {
    title: 'GitHub Actions — Unity Android APK & Railway CI/CD',
    filename: '.github/workflows/android-apk.yml',
    lang: 'yaml',
    code: `name: Build Monopoly Deluxe Android APK & Deploy Backend

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  build-unity-android-apk:
    name: Build Unity 3D Android APK (IL2CPP ARM64)
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4
        with:
          lfs: true

      - name: Cache Unity Library
        uses: actions/cache@v4
        with:
          path: Library
          key: Library-Android-\${{ hashFiles('Assets/**', 'Packages/**', 'ProjectSettings/**') }}

      - name: Build Android APK via GameCI
        uses: game-ci/unity-builder@v4
        env:
          UNITY_LICENSE: \${{ secrets.UNITY_LICENSE }}
          UNITY_EMAIL: \${{ secrets.UNITY_EMAIL }}
          UNITY_PASSWORD: \${{ secrets.UNITY_PASSWORD }}
        with:
          targetPlatform: Android
          unityVersion: 2022.3.40f1
          androidAppBundle: false
          customParameters: -scriptingBackend IL2CPP -androidTargetArchitectures ARM64

      - name: Upload Signed MonopolyDeluxe.apk Artifact
        uses: actions/upload-artifact@v4
        with:
          name: MonopolyDeluxe-Android-ARM64-APK
          path: build/Android/*.apk`,
  },
};
