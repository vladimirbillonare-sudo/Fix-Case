
export enum Rarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY'
}

export interface TeaItem {
  id: string;
  name: string;
  rarity: Rarity;
  value: number; // Approximate value for "sell" or display logic
}

export interface Case {
  id: string;
  name: string;
  price: number;
  color: string;
  type: 'STANDARD' | 'PREMIUM' | 'LEGENDARY';
}

export interface Statistics {
  totalSpent: number;
  totalWon: number;
  itemsOpened: number;
  rarityCounts: {
    [key in Rarity]: number;
  };
}

export interface PityState {
  sinceEpic: number;
  sinceLegendary: number;
}

export interface SpinResult {
  item: TeaItem;
  rngValue: number;
  isPity: boolean;
  pityType?: 'EPIC' | 'LEGENDARY';
}

export interface DemoStats {
  sessionOpened: number;
  sessionProfit: number;
}

export type GameView = 'HOME' | 'WHEEL' | 'RESULT';

// Item currently sitting in the inventory (Cart)
export interface InventoryItem extends TeaItem {
  instanceId: string; // Unique ID for duplicates
  wonAt: number;
}

// Record of a "Checkout" event
export interface Withdrawal {
  id: string;
  timestamp: number;
  items: InventoryItem[];
  totalValue: number;
}

export interface HistoryItem extends TeaItem {
  openedAt: number;
}
