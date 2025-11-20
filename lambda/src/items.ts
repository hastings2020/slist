import { APIGatewayProxyHandler, APIGatewayProxyEvent } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

const dynamodb = new DynamoDB.DocumentClient();
const ITEMS_TABLE = process.env.ITEMS_TABLE || 'shopping-items';
const HISTORY_TABLE = process.env.HISTORY_TABLE || 'shopping-history';

interface ShoppingItem {
  id: string;
  userId: string;
  name: string;
  quantity?: number;
  notes?: string;
  store: string;
  category?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

/**
 * Get all items for a user
 */
export const getItems: APIGatewayProxyHandler = async (event: APIGatewayProxyEvent) => {
  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const store = event.queryStringParameters?.store;
    const completed = event.queryStringParameters?.completed === 'true';

    const params: DynamoDB.DocumentClient.QueryInput = {
      TableName: ITEMS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    };

    // Add filter for completed status
    if (event.queryStringParameters?.completed !== undefined) {
      params.FilterExpression = 'completed = :completed';
      params.ExpressionAttributeValues![':completed'] = completed;
    }

    // Add filter for specific store
    if (store) {
      params.FilterExpression = params.FilterExpression
        ? `${params.FilterExpression} AND store = :store`
        : 'store = :store';
      params.ExpressionAttributeValues![':store'] = store;
    }

    const result = await dynamodb.query(params).promise();

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        items: result.Items || [],
        count: result.Count || 0,
      }),
    };
  } catch (error) {
    console.error('Error getting items:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Create a new shopping item
 */
export const createItem: APIGatewayProxyHandler = async (event: APIGatewayProxyEvent) => {
  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const body = JSON.parse(event.body || '{}');
    const { name, quantity, notes, store, category } = body;

    if (!name || !store) {
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Missing required fields: name, store' }),
      };
    }

    const item: ShoppingItem = {
      id: uuidv4(),
      userId,
      name,
      quantity,
      notes,
      store,
      category,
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

    return {
      statusCode: 201,
      headers: corsHeaders(),
      body: JSON.stringify({ item }),
    };
  } catch (error) {
    console.error('Error creating item:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Update an existing shopping item
 */
export const updateItem: APIGatewayProxyHandler = async (event: APIGatewayProxyEvent) => {
  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const itemId = event.pathParameters?.id;
    if (!itemId) {
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Missing item ID' }),
      };
    }

    const body = JSON.parse(event.body || '{}');
    const { name, quantity, notes, store, category, completed } = body;

    const updateExpression: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    if (name !== undefined) {
      updateExpression.push('#name = :name');
      expressionAttributeNames['#name'] = 'name';
      expressionAttributeValues[':name'] = name;
    }
    if (quantity !== undefined) {
      updateExpression.push('quantity = :quantity');
      expressionAttributeValues[':quantity'] = quantity;
    }
    if (notes !== undefined) {
      updateExpression.push('notes = :notes');
      expressionAttributeValues[':notes'] = notes;
    }
    if (store !== undefined) {
      updateExpression.push('store = :store');
      expressionAttributeValues[':store'] = store;
    }
    if (category !== undefined) {
      updateExpression.push('category = :category');
      expressionAttributeValues[':category'] = category;
    }
    if (completed !== undefined) {
      updateExpression.push('completed = :completed');
      expressionAttributeValues[':completed'] = completed;
      if (completed) {
        updateExpression.push('completedAt = :completedAt');
        expressionAttributeValues[':completedAt'] = new Date().toISOString();
      }
    }

    updateExpression.push('updatedAt = :updatedAt');
    expressionAttributeValues[':updatedAt'] = new Date().toISOString();

    const params: DynamoDB.DocumentClient.UpdateItemInput = {
      TableName: ITEMS_TABLE,
      Key: {
        userId,
        id: itemId,
      },
      UpdateExpression: `SET ${updateExpression.join(', ')}`,
      ExpressionAttributeValues: expressionAttributeValues,
      ConditionExpression: 'attribute_exists(id)',
      ReturnValues: 'ALL_NEW',
    };

    if (Object.keys(expressionAttributeNames).length > 0) {
      params.ExpressionAttributeNames = expressionAttributeNames;
    }

    const result = await dynamodb.update(params).promise();

    // If item is completed, archive to history
    if (completed && result.Attributes) {
      await archiveToHistory(result.Attributes as ShoppingItem);
    }

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({ item: result.Attributes }),
    };
  } catch (error: any) {
    console.error('Error updating item:', error);

    if (error.code === 'ConditionalCheckFailedException') {
      return {
        statusCode: 404,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Item not found' }),
      };
    }

    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Delete a shopping item
 */
export const deleteItem: APIGatewayProxyHandler = async (event: APIGatewayProxyEvent) => {
  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const itemId = event.pathParameters?.id;
    if (!itemId) {
      return {
        statusCode: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Missing item ID' }),
      };
    }

    await dynamodb
      .delete({
        TableName: ITEMS_TABLE,
        Key: {
          userId,
          id: itemId,
        },
        ConditionExpression: 'attribute_exists(id)',
      })
      .promise();

    return {
      statusCode: 204,
      headers: corsHeaders(),
      body: '',
    };
  } catch (error: any) {
    console.error('Error deleting item:', error);

    if (error.code === 'ConditionalCheckFailedException') {
      return {
        statusCode: 404,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Item not found' }),
      };
    }

    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Get shopping history
 */
export const getHistory: APIGatewayProxyHandler = async (event: APIGatewayProxyEvent) => {
  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const limit = parseInt(event.queryStringParameters?.limit || '50');

    const result = await dynamodb
      .query({
        TableName: HISTORY_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
        ScanIndexForward: false, // Get most recent first
        Limit: limit,
      })
      .promise();

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        history: result.Items || [],
        count: result.Count || 0,
      }),
    };
  } catch (error) {
    console.error('Error getting history:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Get frequently purchased items
 */
export const getFrequentItems: APIGatewayProxyHandler = async (event: APIGatewayProxyEvent) => {
  try {
    const userId = event.requestContext.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders(),
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    const limit = parseInt(event.queryStringParameters?.limit || '10');

    // Get recent history
    const history = await dynamodb
      .query({
        TableName: HISTORY_TABLE,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
        ScanIndexForward: false,
        Limit: 100, // Look at last 100 completed items
      })
      .promise();

    // Count frequency of each item
    const itemCounts = new Map<string, { count: number; lastPurchased: string; store: string }>();

    (history.Items || []).forEach((entry: any) => {
      entry.items?.forEach((item: ShoppingItem) => {
        const key = item.name.toLowerCase();
        const existing = itemCounts.get(key);
        if (existing) {
          existing.count++;
          if (item.completedAt && item.completedAt > existing.lastPurchased) {
            existing.lastPurchased = item.completedAt;
          }
        } else {
          itemCounts.set(key, {
            count: 1,
            lastPurchased: item.completedAt || item.updatedAt,
            store: item.store,
          });
        }
      });
    });

    // Convert to array and sort by frequency
    const frequentItems = Array.from(itemCounts.entries())
      .map(([name, data]) => ({
        name,
        ...data,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

    return {
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify({
        items: frequentItems,
      }),
    };
  } catch (error) {
    console.error('Error getting frequent items:', error);
    return {
      statusCode: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

/**
 * Archive completed item to history
 */
async function archiveToHistory(item: ShoppingItem): Promise<void> {
  const timestamp = new Date().toISOString();

  await dynamodb
    .put({
      TableName: HISTORY_TABLE,
      Item: {
        userId: item.userId,
        timestamp,
        items: [item],
        ttl: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60, // 1 year TTL
      },
    })
    .promise();
}

/**
 * CORS headers
 */
function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Content-Type': 'application/json',
  };
}
