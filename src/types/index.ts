export type Store =
  | 'costco'
  | 'walmart'
  | 'target'
  | 'wholefoods'
  | 'safeway'
  | 'traderjoes'
  | 'kroger'
  | 'local';

export interface ShoppingItem {
  id: string;
  userId: string;
  name: string;
  quantity?: number;
  notes?: string;
  store: Store;
  category?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface ShoppingList {
  id: string;
  userId: string;
  name: string;
  items: ShoppingItem[];
  sharedWith?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FrequentItem {
  name: string;
  store: Store;
  count: number;
  lastPurchased: string;
}

export interface ShoppingHistory {
  userId: string;
  items: ShoppingItem[];
  timestamp: string;
}

export interface VoiceCommand {
  type: 'add' | 'remove' | 'complete' | 'location' | 'list';
  item?: string;
  store?: Store;
  quantity?: number;
  notes?: string;
}

export interface StoreInfo {
  name: Store;
  displayName: string;
  color: string;
  categories: string[];
}

export const STORES: Record<Store, StoreInfo> = {
  costco: {
    name: 'costco',
    displayName: 'Costco',
    color: '#0A5DA6',
    categories: ['bulk', 'electronics', 'groceries', 'household', 'fresh', 'frozen'],
  },
  walmart: {
    name: 'walmart',
    displayName: 'Walmart',
    color: '#0071CE',
    categories: ['groceries', 'electronics', 'clothing', 'household', 'pharmacy', 'fresh'],
  },
  target: {
    name: 'target',
    displayName: 'Target',
    color: '#CC0000',
    categories: ['groceries', 'electronics', 'clothing', 'household', 'pharmacy', 'beauty'],
  },
  wholefoods: {
    name: 'wholefoods',
    displayName: 'Whole Foods',
    color: '#00674E',
    categories: ['organic', 'fresh', 'groceries', 'specialty', 'prepared'],
  },
  safeway: {
    name: 'safeway',
    displayName: 'Safeway',
    color: '#E31837',
    categories: ['groceries', 'fresh', 'bakery', 'deli', 'pharmacy'],
  },
  traderjoes: {
    name: 'traderjoes',
    displayName: "Trader Joe's",
    color: '#D4202C',
    categories: ['specialty', 'frozen', 'fresh', 'groceries', 'snacks'],
  },
  kroger: {
    name: 'kroger',
    displayName: 'Kroger',
    color: '#004C97',
    categories: ['groceries', 'fresh', 'bakery', 'deli', 'pharmacy'],
  },
  local: {
    name: 'local',
    displayName: 'Local Store',
    color: '#6B7280',
    categories: ['groceries', 'fresh', 'specialty'],
  },
};
