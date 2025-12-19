
import { Case, Rarity, TeaItem } from './types';

// Colors
export const COLORS = {
  [Rarity.COMMON]: '#9CA3AF', // Gray-400
  [Rarity.RARE]: '#4A90E2',
  [Rarity.EPIC]: '#9B59B6',
  [Rarity.LEGENDARY]: '#F39C12',
};

// Cases configuration
export const CASES: Case[] = [
  {
    id: 'case_std',
    name: 'Стандарт',
    price: 250,
    color: 'bg-green-600',
    type: 'STANDARD'
  },
  {
    id: 'case_prm',
    name: 'Премиум',
    price: 500,
    color: 'bg-yellow-600',
    type: 'PREMIUM'
  },
  {
    id: 'case_leg',
    name: 'Легенда',
    price: 1000,
    color: 'bg-purple-600',
    type: 'LEGENDARY'
  }
];

// Potential Prizes (Translated)
const COMMON_TEAS = [
  'Зелёный Чай', 'Чёрный Чай', 'Улун', 'Белый Чай', 'Пуэр',
  'Жасмин', 'Мята', 'Ромашка', 'Каркаде', 'Эрл Грей'
];

const RARE_TEAS = [
  'Ягодный Микс', 'Мед и Лимон', 'Лавандовый Сон', 'Пряный Сад', 'Тропик Фьюжн'
];

const EPIC_TEAS = [
  'Премиум Коллекция', 'Делюкс Селекшн', 'Выбор Мастера'
];

const LEGENDARY_TEAS = [
  'Эксклюзивное Издание'
];

// Helper to generate items. Value is placeholder here, overridden by gameLogic based on Case Type.
const createItems = (names: string[], rarity: Rarity): TeaItem[] => {
  return names.map((name, idx) => ({
    id: `${rarity.toLowerCase()}_${idx}`,
    name,
    rarity,
    value: 0 
  }));
};

export const ALL_ITEMS: Record<Rarity, TeaItem[]> = {
  [Rarity.COMMON]: createItems(COMMON_TEAS, Rarity.COMMON),
  [Rarity.RARE]: createItems(RARE_TEAS, Rarity.RARE),
  [Rarity.EPIC]: createItems(EPIC_TEAS, Rarity.EPIC),
  [Rarity.LEGENDARY]: createItems(LEGENDARY_TEAS, Rarity.LEGENDARY),
};

export const INITIAL_BALANCE = 1000;

export const PROBABILITIES = {
  [Rarity.COMMON]: 60,
  [Rarity.RARE]: 25,
  [Rarity.EPIC]: 12,
  [Rarity.LEGENDARY]: 3,
};

export const PITY_LIMITS = {
  EPIC: 25,
  LEGENDARY: 50
};

// ECONOMY BALANCING
// Defines the value of items based on the Case Type and Rarity.
export const PAYOUT_RATES = {
  STANDARD: {
    [Rarity.COMMON]: 110,   // Cost 250 -> Lose 140
    [Rarity.RARE]: 320,     // Cost 250 -> Win 70
    [Rarity.EPIC]: 850,     // Cost 250 -> Win 600
    [Rarity.LEGENDARY]: 3500 // Jackpot
  },
  PREMIUM: {
    [Rarity.COMMON]: 220,   // Cost 500 -> Lose 280
    [Rarity.RARE]: 650,     // Cost 500 -> Win 150
    [Rarity.EPIC]: 1700,    // Cost 500 -> Win 1200
    [Rarity.LEGENDARY]: 7000 // Jackpot
  },
  LEGENDARY: {
    [Rarity.COMMON]: 450,   // Cost 1000 -> Lose 550 (Better than 80RUB!)
    [Rarity.RARE]: 1350,    // Cost 1000 -> Win 350
    [Rarity.EPIC]: 3500,    // Cost 1000 -> Win 2500
    [Rarity.LEGENDARY]: 15000 // Massive Jackpot
  }
};
