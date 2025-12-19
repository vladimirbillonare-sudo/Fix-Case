
import { ALL_ITEMS, PROBABILITIES, PITY_LIMITS, PAYOUT_RATES } from '../constants';
import { Rarity, TeaItem, PityState, SpinResult } from '../types';

export const spinWheel = (pityState: PityState, caseType: 'STANDARD' | 'PREMIUM' | 'LEGENDARY'): SpinResult => {
  const rand = Math.random() * 100;
  let rarity: Rarity;
  let isPity = false;
  let pityType: 'EPIC' | 'LEGENDARY' | undefined;

  // 1. Check Legendary Pity
  if (pityState.sinceLegendary >= PITY_LIMITS.LEGENDARY - 1) { 
    rarity = Rarity.LEGENDARY;
    isPity = true;
    pityType = 'LEGENDARY';
  } 
  // 2. Check Epic Pity
  else if (pityState.sinceEpic >= PITY_LIMITS.EPIC - 1) {
    // Natural Logic check for upgrade
    let naturalRarity: Rarity;
    if (rand < PROBABILITIES[Rarity.COMMON]) naturalRarity = Rarity.COMMON;
    else if (rand < PROBABILITIES[Rarity.COMMON] + PROBABILITIES[Rarity.RARE]) naturalRarity = Rarity.RARE;
    else if (rand < PROBABILITIES[Rarity.COMMON] + PROBABILITIES[Rarity.RARE] + PROBABILITIES[Rarity.EPIC]) naturalRarity = Rarity.EPIC;
    else naturalRarity = Rarity.LEGENDARY;

    if (naturalRarity === Rarity.LEGENDARY) {
       rarity = Rarity.LEGENDARY;
       isPity = false; 
    } else if (naturalRarity === Rarity.EPIC) {
       rarity = Rarity.EPIC;
       isPity = false; 
    } else {
       rarity = Rarity.EPIC;
       isPity = true;
       pityType = 'EPIC';
    }
  } else {
    // Standard Logic
    if (rand < PROBABILITIES[Rarity.COMMON]) {
      rarity = Rarity.COMMON;
    } else if (rand < PROBABILITIES[Rarity.COMMON] + PROBABILITIES[Rarity.RARE]) {
      rarity = Rarity.RARE;
    } else if (rand < PROBABILITIES[Rarity.COMMON] + PROBABILITIES[Rarity.RARE] + PROBABILITIES[Rarity.EPIC]) {
      rarity = Rarity.EPIC;
    } else {
      rarity = Rarity.LEGENDARY;
    }
  }

  // Get random item descriptor
  const items = ALL_ITEMS[rarity];
  const randomItemBase = items[Math.floor(Math.random() * items.length)];
  
  // Apply Dynamic Value based on Case Type
  const dynamicValue = PAYOUT_RATES[caseType][rarity];

  const finalItem: TeaItem = {
    ...randomItemBase,
    value: dynamicValue
  };
  
  return {
    item: finalItem,
    rngValue: rand,
    isPity,
    pityType
  };
};
