import { VoiceCommand, Store, STORES } from '@/types';

/**
 * Natural Language Processing utilities for parsing voice and text commands
 */

// Common quantity patterns
const QUANTITY_PATTERNS = [
  /(\d+)\s*(bottles?|cans?|boxes?|packs?|lbs?|pounds?|oz|ounces?|gallons?|quarts?|pints?)/i,
  /(\d+)\s+(?:of\s+)?/i,
  /a\s+(couple|few|dozen|pair)/i,
];

// Store name variations
const STORE_VARIATIONS: Record<string, Store[]> = {
  costco: ['costco', 'cosco'],
  walmart: ['walmart', 'wal-mart', 'wal mart'],
  target: ['target'],
  wholefoods: ['whole foods', 'wholefoods', 'whole food'],
  safeway: ['safeway', 'safe way'],
  traderjoes: ["trader joe's", "trader joes", 'trader joe', 'tj'],
  kroger: ['kroger', 'krogers'],
  local: ['local', 'local store', 'nearby', 'corner store'],
};

/**
 * Parses a voice or text command into a structured VoiceCommand object
 */
export function parseCommand(input: string): VoiceCommand | null {
  const normalized = input.toLowerCase().trim();

  // Check for "I'm at [store]" pattern
  const locationMatch = normalized.match(/(?:i'?m|i am)\s+(?:at|in)\s+(.+)/i);
  if (locationMatch) {
    const store = extractStore(locationMatch[1]);
    if (store) {
      return {
        type: 'location',
        store,
      };
    }
  }

  // Check for "add [item]" pattern
  const addPatterns = [
    /^(?:add|put|insert)\s+(.+?)(?:\s+to\s+(?:my\s+)?(?:shopping\s+)?list)?$/i,
    /^(?:i\s+need|get|buy)\s+(.+)$/i,
  ];

  for (const pattern of addPatterns) {
    const match = normalized.match(pattern);
    if (match) {
      const itemText = match[1];
      const { item, quantity, store } = extractItemDetails(itemText);
      return {
        type: 'add',
        item,
        quantity,
        store,
      };
    }
  }

  // Check for "remove [item]" pattern
  const removePatterns = [
    /^(?:remove|delete|take off)\s+(.+?)(?:\s+from\s+(?:my\s+)?(?:shopping\s+)?list)?$/i,
  ];

  for (const pattern of removePatterns) {
    const match = normalized.match(pattern);
    if (match) {
      return {
        type: 'remove',
        item: match[1].trim(),
      };
    }
  }

  // Check for "complete [item]" pattern
  const completePatterns = [
    /^(?:complete|check off|mark|bought|got)\s+(.+)$/i,
    /^(?:i\s+)?(?:got|bought)\s+(?:the\s+)?(.+)$/i,
  ];

  for (const pattern of completePatterns) {
    const match = normalized.match(pattern);
    if (match) {
      return {
        type: 'complete',
        item: match[1].trim(),
      };
    }
  }

  // Check for "what's on my list" patterns
  const listPatterns = [
    /^(?:what'?s|show|list|tell me)\s+(?:on\s+)?(?:my\s+)?(.+?\s+)?(?:shopping\s+)?list$/i,
    /^(?:show|list)\s+(?:my\s+)?(.+?)(?:\s+items?)?$/i,
  ];

  for (const pattern of listPatterns) {
    const match = normalized.match(pattern);
    if (match) {
      const storeText = match[1]?.trim();
      const store = storeText ? extractStore(storeText) : undefined;
      return {
        type: 'list',
        store,
      };
    }
  }

  return null;
}

/**
 * Extracts item details from text including quantity and store
 */
function extractItemDetails(text: string): {
  item: string;
  quantity?: number;
  store?: Store;
} {
  let item = text.trim();
  let quantity: number | undefined;
  let store: Store | undefined;

  // Extract quantity
  for (const pattern of QUANTITY_PATTERNS) {
    const match = item.match(pattern);
    if (match) {
      const num = parseInt(match[1]);
      if (!isNaN(num)) {
        quantity = num;
        item = item.replace(match[0], '').trim();
        break;
      }
    }
  }

  // Extract store mention
  const storeMatch = item.match(/(?:from|at)\s+(.+?)(?:\s|$)/i);
  if (storeMatch) {
    store = extractStore(storeMatch[1]);
    if (store) {
      item = item.replace(storeMatch[0], '').trim();
    }
  }

  // Clean up common filler words
  item = item
    .replace(/^(?:some|a|an|the)\s+/i, '')
    .replace(/\s+(?:please|thanks|thank you)$/i, '')
    .trim();

  return { item, quantity, store };
}

/**
 * Extracts a store name from text
 */
function extractStore(text: string): Store | undefined {
  const normalized = text.toLowerCase().trim();

  for (const [store, variations] of Object.entries(STORE_VARIATIONS)) {
    for (const variation of variations) {
      if (normalized.includes(variation)) {
        return store as Store;
      }
    }
  }

  return undefined;
}

/**
 * Generates a natural language response for a command
 */
export function generateResponse(command: VoiceCommand, success: boolean = true): string {
  if (!success) {
    return "I'm sorry, I couldn't understand that. Can you try again?";
  }

  switch (command.type) {
    case 'add':
      const quantityText = command.quantity ? `${command.quantity} ` : '';
      const storeText = command.store ? ` to your ${STORES[command.store].displayName} list` : '';
      return `Added ${quantityText}${command.item}${storeText}.`;

    case 'remove':
      return `Removed ${command.item} from your list.`;

    case 'complete':
      return `Marked ${command.item} as purchased.`;

    case 'location':
      return `Showing your ${STORES[command.store!].displayName} list.`;

    case 'list':
      if (command.store) {
        return `Here's what's on your ${STORES[command.store].displayName} list.`;
      }
      return "Here's your shopping list.";

    default:
      return 'Done.';
  }
}

/**
 * Validates if a command is valid
 */
export function isValidCommand(command: VoiceCommand): boolean {
  if (command.type === 'add' && !command.item) {
    return false;
  }
  if (command.type === 'remove' && !command.item) {
    return false;
  }
  if (command.type === 'complete' && !command.item) {
    return false;
  }
  if (command.type === 'location' && !command.store) {
    return false;
  }
  return true;
}
