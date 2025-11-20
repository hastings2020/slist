import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

const dynamodb = new DynamoDB.DocumentClient();
const ITEMS_TABLE = process.env.ITEMS_TABLE || 'shopping-items';

/**
 * Alexa Skill handler
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const request = JSON.parse(event.body || '{}');
    const requestType = request.request.type;

    // Verify the request is from Alexa
    if (!request.session?.user?.userId) {
      return buildResponse('Error', 'Unauthorized request', true);
    }

    const userId = request.session.user.userId;

    switch (requestType) {
      case 'LaunchRequest':
        return handleLaunchRequest();

      case 'IntentRequest':
        return handleIntentRequest(request, userId);

      case 'SessionEndedRequest':
        return buildResponse('', '', true);

      default:
        return buildResponse('Error', "I didn't understand that request", true);
    }
  } catch (error) {
    console.error('Alexa handler error:', error);
    return buildResponse('Error', 'Sorry, something went wrong', true);
  }
};

/**
 * Handle launch request
 */
function handleLaunchRequest() {
  const speechText = "Welcome to Voice Shopping List. You can add items, check your lists, or tell me when you're at a store.";
  return buildResponse('Welcome', speechText, false);
}

/**
 * Handle intent requests
 */
async function handleIntentRequest(request: any, userId: string) {
  const intentName = request.request.intent.name;
  const slots = request.request.intent.slots || {};

  switch (intentName) {
    case 'AddItemIntent':
      return handleAddItem(slots, userId);

    case 'RemoveItemIntent':
      return handleRemoveItem(slots, userId);

    case 'CheckListIntent':
      return handleCheckList(slots, userId);

    case 'LocationIntent':
      return handleLocation(slots, userId);

    case 'CompleteItemIntent':
      return handleCompleteItem(slots, userId);

    case 'AMAZON.HelpIntent':
      return buildResponse(
        'Help',
        'You can say things like: add milk, what\'s on my Costco list, or I\'m at Trader Joe\'s. What would you like to do?',
        false
      );

    case 'AMAZON.CancelIntent':
    case 'AMAZON.StopIntent':
      return buildResponse('Goodbye', 'Happy shopping!', true);

    default:
      return buildResponse('Error', "I didn't understand that. Can you try again?", false);
  }
}

/**
 * Handle adding an item
 */
async function handleAddItem(slots: any, userId: string) {
  const itemName = slots.item?.value;
  const quantity = slots.quantity?.value ? parseInt(slots.quantity.value) : undefined;
  const storeName = slots.store?.value;

  if (!itemName) {
    return buildResponse('Error', 'What would you like to add to your list?', false);
  }

  // Determine store (use provided store or categorize)
  const store = storeName ? normalizeStore(storeName) : await categorizeItem(itemName);

  const item = {
    id: uuidv4(),
    userId,
    name: itemName,
    quantity,
    store,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await dynamodb
    .put({
      TableName: ITEMS_TABLE,
      Item: item,
    })
    .promise();

  const quantityText = quantity ? `${quantity} ` : '';
  const storeText = ` to your ${getStoreName(store)} list`;
  const speechText = `Added ${quantityText}${itemName}${storeText}.`;

  return buildResponse('Item Added', speechText, true);
}

/**
 * Handle removing an item
 */
async function handleRemoveItem(slots: any, userId: string) {
  const itemName = slots.item?.value;

  if (!itemName) {
    return buildResponse('Error', 'What would you like to remove from your list?', false);
  }

  // Find the item
  const items = await findItemsByName(userId, itemName);

  if (items.length === 0) {
    return buildResponse('Not Found', `I couldn't find ${itemName} on your list.`, true);
  }

  // Delete the first matching item
  await dynamodb
    .delete({
      TableName: ITEMS_TABLE,
      Key: {
        userId,
        id: items[0].id,
      },
    })
    .promise();

  return buildResponse('Item Removed', `Removed ${itemName} from your list.`, true);
}

/**
 * Handle checking the list
 */
async function handleCheckList(slots: any, userId: string) {
  const storeName = slots.store?.value;
  const store = storeName ? normalizeStore(storeName) : undefined;

  const params: DynamoDB.DocumentClient.QueryInput = {
    TableName: ITEMS_TABLE,
    KeyConditionExpression: 'userId = :userId',
    FilterExpression: 'completed = :completed',
    ExpressionAttributeValues: {
      ':userId': userId,
      ':completed': false,
    },
  };

  if (store) {
    params.FilterExpression += ' AND store = :store';
    params.ExpressionAttributeValues![':store'] = store;
  }

  const result = await dynamodb.query(params).promise();
  const items = result.Items || [];

  if (items.length === 0) {
    const storeText = store ? ` at ${getStoreName(store)}` : '';
    return buildResponse('Empty List', `You don't have any items${storeText}.`, true);
  }

  const storeText = store ? ` at ${getStoreName(store)}` : '';
  const itemList = items.map((item: any) => {
    const qty = item.quantity ? `${item.quantity} ` : '';
    return `${qty}${item.name}`;
  }).join(', ');

  const speechText = `You have ${items.length} item${items.length > 1 ? 's' : ''}${storeText}: ${itemList}.`;

  return buildResponse('Your List', speechText, true);
}

/**
 * Handle location announcement
 */
async function handleLocation(slots: any, userId: string) {
  const storeName = slots.store?.value;

  if (!storeName) {
    return buildResponse('Error', 'Which store are you at?', false);
  }

  const store = normalizeStore(storeName);

  const result = await dynamodb
    .query({
      TableName: ITEMS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      FilterExpression: 'store = :store AND completed = :completed',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':store': store,
        ':completed': false,
      },
    })
    .promise();

  const items = result.Items || [];

  if (items.length === 0) {
    return buildResponse('Empty List', `You don't need anything from ${getStoreName(store)}.`, true);
  }

  const itemList = items.map((item: any) => {
    const qty = item.quantity ? `${item.quantity} ` : '';
    return `${qty}${item.name}`;
  }).join(', ');

  const speechText = `You need ${items.length} item${items.length > 1 ? 's' : ''} from ${getStoreName(store)}: ${itemList}.`;

  return buildResponse('Store List', speechText, true);
}

/**
 * Handle completing an item
 */
async function handleCompleteItem(slots: any, userId: string) {
  const itemName = slots.item?.value;

  if (!itemName) {
    return buildResponse('Error', 'Which item did you get?', false);
  }

  const items = await findItemsByName(userId, itemName);

  if (items.length === 0) {
    return buildResponse('Not Found', `I couldn't find ${itemName} on your list.`, true);
  }

  // Mark the first matching item as completed
  await dynamodb
    .update({
      TableName: ITEMS_TABLE,
      Key: {
        userId,
        id: items[0].id,
      },
      UpdateExpression: 'SET completed = :completed, completedAt = :completedAt, updatedAt = :updatedAt',
      ExpressionAttributeValues: {
        ':completed': true,
        ':completedAt': new Date().toISOString(),
        ':updatedAt': new Date().toISOString(),
      },
    })
    .promise();

  return buildResponse('Item Completed', `Marked ${itemName} as purchased. Great!`, true);
}

/**
 * Find items by name (case-insensitive partial match)
 */
async function findItemsByName(userId: string, itemName: string): Promise<any[]> {
  const result = await dynamodb
    .query({
      TableName: ITEMS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    })
    .promise();

  const normalizedSearch = itemName.toLowerCase();
  return (result.Items || []).filter((item: any) =>
    item.name.toLowerCase().includes(normalizedSearch)
  );
}

/**
 * Simple item categorization
 */
async function categorizeItem(itemName: string): Promise<string> {
  const name = itemName.toLowerCase();

  // Bulk items
  if (name.includes('bulk') || name.includes('case') || name.includes('pack')) {
    return 'costco';
  }

  // Organic items
  if (name.includes('organic') || name.includes('grass-fed')) {
    return 'wholefoods';
  }

  // Default to general grocery
  return 'safeway';
}

/**
 * Normalize store name from Alexa to our store codes
 */
function normalizeStore(storeName: string): string {
  const normalized = storeName.toLowerCase().replace(/[']/g, '');

  const storeMap: Record<string, string> = {
    costco: 'costco',
    walmart: 'walmart',
    target: 'target',
    'whole foods': 'wholefoods',
    wholefoods: 'wholefoods',
    safeway: 'safeway',
    'trader joes': 'traderjoes',
    'trader joe': 'traderjoes',
    traderjoes: 'traderjoes',
    tj: 'traderjoes',
    kroger: 'kroger',
  };

  return storeMap[normalized] || 'local';
}

/**
 * Get display name for store
 */
function getStoreName(store: string): string {
  const storeNames: Record<string, string> = {
    costco: 'Costco',
    walmart: 'Walmart',
    target: 'Target',
    wholefoods: 'Whole Foods',
    safeway: 'Safeway',
    traderjoes: "Trader Joe's",
    kroger: 'Kroger',
    local: 'local store',
  };

  return storeNames[store] || store;
}

/**
 * Build Alexa response
 */
function buildResponse(title: string, speechText: string, shouldEndSession: boolean) {
  return {
    statusCode: 200,
    body: JSON.stringify({
      version: '1.0',
      response: {
        outputSpeech: {
          type: 'PlainText',
          text: speechText,
        },
        card: {
          type: 'Simple',
          title,
          content: speechText,
        },
        shouldEndSession,
      },
    }),
  };
}
