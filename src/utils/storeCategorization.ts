import { Store } from '@/types';

interface ItemMapping {
  keywords: string[];
  stores: Store[];
  primaryStore?: Store;
}

// Comprehensive item-to-store mapping database
const ITEM_MAPPINGS: ItemMapping[] = [
  // Bulk items - Costco specialties
  {
    keywords: ['bulk', 'case', 'pack of', 'dozen', 'gallon', 'pound bag'],
    stores: ['costco', 'walmart'],
    primaryStore: 'costco',
  },

  // Organic/Specialty - Whole Foods
  {
    keywords: ['organic', 'grass-fed', 'free-range', 'pasture-raised', 'non-gmo', 'vegan', 'gluten-free'],
    stores: ['wholefoods', 'traderjoes', 'local'],
    primaryStore: 'wholefoods',
  },

  // Trader Joe's specialties
  {
    keywords: ['cauliflower gnocchi', 'everything bagel', 'mandarin orange chicken', 'cookie butter'],
    stores: ['traderjoes'],
    primaryStore: 'traderjoes',
  },

  // Fresh produce - available everywhere but quality varies
  {
    keywords: ['apple', 'banana', 'orange', 'grapes', 'strawberries', 'lettuce', 'tomato', 'potato'],
    stores: ['wholefoods', 'safeway', 'kroger', 'walmart', 'target', 'traderjoes', 'local'],
    primaryStore: 'wholefoods',
  },

  // Meat & Seafood
  {
    keywords: ['chicken', 'beef', 'pork', 'salmon', 'shrimp', 'fish', 'steak', 'ground beef'],
    stores: ['costco', 'wholefoods', 'safeway', 'kroger', 'walmart'],
    primaryStore: 'costco',
  },

  // Dairy
  {
    keywords: ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'eggs', 'half and half'],
    stores: ['costco', 'safeway', 'kroger', 'walmart', 'target', 'traderjoes', 'wholefoods'],
    primaryStore: 'costco',
  },

  // Frozen foods
  {
    keywords: ['frozen', 'ice cream', 'frozen pizza', 'frozen vegetables', 'frozen fruit'],
    stores: ['traderjoes', 'costco', 'walmart', 'target', 'safeway', 'kroger'],
    primaryStore: 'traderjoes',
  },

  // Bakery
  {
    keywords: ['bread', 'bagels', 'croissant', 'muffin', 'cake', 'pastry', 'cookies'],
    stores: ['safeway', 'kroger', 'wholefoods', 'traderjoes', 'costco', 'walmart', 'local'],
    primaryStore: 'safeway',
  },

  // Beverages
  {
    keywords: ['water', 'soda', 'juice', 'coffee', 'tea', 'beer', 'wine', 'sparkling water'],
    stores: ['costco', 'walmart', 'target', 'safeway', 'kroger', 'traderjoes'],
    primaryStore: 'costco',
  },

  // Snacks
  {
    keywords: ['chips', 'crackers', 'nuts', 'granola', 'protein bar', 'candy', 'chocolate'],
    stores: ['costco', 'traderjoes', 'walmart', 'target', 'safeway', 'kroger'],
    primaryStore: 'costco',
  },

  // Household items
  {
    keywords: ['paper towels', 'toilet paper', 'laundry detergent', 'dish soap', 'cleaner', 'trash bags'],
    stores: ['costco', 'walmart', 'target', 'safeway', 'kroger'],
    primaryStore: 'costco',
  },

  // Electronics
  {
    keywords: ['tv', 'laptop', 'headphones', 'charger', 'battery', 'electronics'],
    stores: ['costco', 'walmart', 'target'],
    primaryStore: 'costco',
  },

  // Pharmacy items
  {
    keywords: ['medicine', 'vitamins', 'supplements', 'bandages', 'prescription', 'aspirin', 'ibuprofen'],
    stores: ['walmart', 'target', 'safeway', 'kroger', 'costco'],
    primaryStore: 'walmart',
  },

  // Beauty & Personal Care
  {
    keywords: ['shampoo', 'conditioner', 'soap', 'toothpaste', 'deodorant', 'makeup', 'skincare'],
    stores: ['target', 'walmart', 'safeway', 'kroger'],
    primaryStore: 'target',
  },

  // Baby items
  {
    keywords: ['diapers', 'wipes', 'baby food', 'formula', 'baby lotion'],
    stores: ['costco', 'walmart', 'target', 'safeway', 'kroger'],
    primaryStore: 'costco',
  },

  // Pet supplies
  {
    keywords: ['dog food', 'cat food', 'pet food', 'cat litter', 'dog treats', 'pet supplies'],
    stores: ['costco', 'walmart', 'target', 'safeway', 'kroger'],
    primaryStore: 'costco',
  },
];

// Common grocery items by category
const CATEGORY_MAPPINGS: Record<string, Store[]> = {
  produce: ['wholefoods', 'safeway', 'kroger', 'walmart', 'traderjoes', 'local'],
  meat: ['costco', 'wholefoods', 'safeway', 'kroger', 'walmart'],
  dairy: ['costco', 'safeway', 'kroger', 'walmart', 'traderjoes'],
  bakery: ['safeway', 'kroger', 'wholefoods', 'traderjoes', 'local'],
  frozen: ['traderjoes', 'costco', 'walmart', 'safeway'],
  beverages: ['costco', 'walmart', 'safeway', 'kroger'],
  snacks: ['costco', 'traderjoes', 'walmart', 'target'],
  household: ['costco', 'walmart', 'target'],
  electronics: ['costco', 'walmart', 'target'],
  pharmacy: ['walmart', 'target', 'safeway', 'kroger'],
  beauty: ['target', 'walmart', 'safeway'],
  baby: ['costco', 'walmart', 'target'],
  pet: ['costco', 'walmart', 'target'],
};

/**
 * Categorizes an item and determines which stores likely carry it
 * Uses natural language processing to analyze item names
 */
export function categorizeItem(itemName: string): {
  stores: Store[];
  primaryStore: Store;
  confidence: number;
} {
  const normalizedName = itemName.toLowerCase().trim();

  // Check for exact keyword matches first
  for (const mapping of ITEM_MAPPINGS) {
    for (const keyword of mapping.keywords) {
      if (normalizedName.includes(keyword.toLowerCase())) {
        return {
          stores: mapping.stores,
          primaryStore: mapping.primaryStore || mapping.stores[0],
          confidence: 0.9,
        };
      }
    }
  }

  // If no exact match, use general heuristics
  // Check if it's likely organic/specialty
  if (
    normalizedName.includes('organic') ||
    normalizedName.includes('specialty') ||
    normalizedName.includes('artisan')
  ) {
    return {
      stores: ['wholefoods', 'traderjoes', 'local'],
      primaryStore: 'wholefoods',
      confidence: 0.7,
    };
  }

  // Check if it mentions bulk or large quantity
  if (
    normalizedName.includes('bulk') ||
    normalizedName.match(/\d+\s*(pack|case|count)/) ||
    normalizedName.includes('gallon') ||
    normalizedName.match(/\d+\s*lb/)
  ) {
    return {
      stores: ['costco', 'walmart'],
      primaryStore: 'costco',
      confidence: 0.8,
    };
  }

  // Default: item available at most grocery stores
  return {
    stores: ['safeway', 'kroger', 'walmart', 'target', 'local'],
    primaryStore: 'safeway',
    confidence: 0.5,
  };
}

/**
 * Suggests alternative stores for an item
 */
export function suggestAlternativeStores(itemName: string, currentStore: Store): Store[] {
  const { stores } = categorizeItem(itemName);
  return stores.filter(store => store !== currentStore);
}

/**
 * Determines if a store typically carries a specific item
 */
export function storeCarriesItem(store: Store, itemName: string): boolean {
  const { stores } = categorizeItem(itemName);
  return stores.includes(store);
}

/**
 * Groups items by their primary store
 */
export function groupItemsByStore(items: string[]): Record<Store, string[]> {
  const grouped: Partial<Record<Store, string[]>> = {};

  items.forEach(item => {
    const { primaryStore } = categorizeItem(item);
    if (!grouped[primaryStore]) {
      grouped[primaryStore] = [];
    }
    grouped[primaryStore]!.push(item);
  });

  return grouped as Record<Store, string[]>;
}

/**
 * Calculates a score for how well a store matches an item
 */
export function calculateStoreMatch(store: Store, itemName: string): number {
  const { stores, primaryStore, confidence } = categorizeItem(itemName);

  if (!stores.includes(store)) {
    return 0;
  }

  if (store === primaryStore) {
    return confidence;
  }

  // Secondary stores get a lower score
  const index = stores.indexOf(store);
  return confidence * (1 - index * 0.1);
}
