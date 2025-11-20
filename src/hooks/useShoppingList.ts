import { useState, useCallback } from 'react';
import { ShoppingItem } from '@/types';
import { get, post, put, del } from 'aws-amplify/api';

const API_NAME = 'ShoppingListAPI';

export function useShoppingList(userId?: string) {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshItems = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await get({
        apiName: API_NAME,
        path: '/items',
      }).response;

      const data = await response.body.json() as any;
      setItems(data.items || []);
    } catch (err: any) {
      console.error('Error fetching items:', err);
      setError('Failed to load items');
      // For development, use mock data if API fails
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addItem = useCallback(
    async (itemData: {
      name: string;
      quantity?: number;
      notes?: string;
      store: string;
    }) => {
      if (!userId) return;

      setError(null);

      try {
        const response = await post({
          apiName: API_NAME,
          path: '/items',
          options: {
            body: itemData,
          },
        }).response;

        const data = await response.body.json() as any;
        setItems(prev => [...prev, data.item]);
      } catch (err: any) {
        console.error('Error adding item:', err);
        setError('Failed to add item');

        // For development, add item locally if API fails
        const newItem: ShoppingItem = {
          id: Date.now().toString(),
          userId: userId || '',
          name: itemData.name,
          quantity: itemData.quantity,
          notes: itemData.notes,
          store: itemData.store as any,
          completed: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setItems(prev => [...prev, newItem]);
      }
    },
    [userId]
  );

  const updateItem = useCallback(
    async (id: string, updates: Partial<ShoppingItem>) => {
      if (!userId) return;

      setError(null);

      try {
        const response = await put({
          apiName: API_NAME,
          path: `/items/${id}`,
          options: {
            body: updates,
          },
        }).response;

        const data = await response.body.json() as any;
        setItems(prev => prev.map(item => (item.id === id ? data.item : item)));
      } catch (err: any) {
        console.error('Error updating item:', err);
        setError('Failed to update item');

        // For development, update item locally if API fails
        setItems(prev =>
          prev.map(item =>
            item.id === id
              ? { ...item, ...updates, updatedAt: new Date().toISOString() }
              : item
          )
        );
      }
    },
    [userId]
  );

  const deleteItem = useCallback(
    async (id: string) => {
      if (!userId) return;

      setError(null);

      try {
        await del({
          apiName: API_NAME,
          path: `/items/${id}`,
        }).response;

        setItems(prev => prev.filter(item => item.id !== id));
      } catch (err: any) {
        console.error('Error deleting item:', err);
        setError('Failed to delete item');

        // For development, delete item locally if API fails
        setItems(prev => prev.filter(item => item.id !== id));
      }
    },
    [userId]
  );

  return {
    items,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem,
    refreshItems,
  };
}
