'use client';

import { useState, useEffect } from 'react';
import { ShoppingItem, Store } from '@/types';
import VoiceInput from './VoiceInput';
import StoreCard from './StoreCard';
import QuickAdd from './QuickAdd';
import LocationSelector from './LocationSelector';
import ItemStats from './ItemStats';
import { useShoppingList } from '@/hooks/useShoppingList';

interface ShoppingListAppProps {
  user: any;
  signOut?: () => void;
}

export default function ShoppingListApp({ user, signOut }: ShoppingListAppProps) {
  const {
    items,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem,
    refreshItems,
  } = useShoppingList(user?.userId);

  const [currentStore, setCurrentStore] = useState<Store | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompleted, setShowCompleted] = useState(false);

  useEffect(() => {
    refreshItems();
  }, [refreshItems]);

  // Filter items based on current store and search
  const filteredItems = items.filter(item => {
    // Filter by store if location is set
    if (currentStore && item.store !== currentStore) {
      return false;
    }

    // Filter by completed status
    if (!showCompleted && item.completed) {
      return false;
    }

    // Filter by search query
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });

  // Group items by store
  const itemsByStore = filteredItems.reduce((acc, item) => {
    if (!acc[item.store]) {
      acc[item.store] = [];
    }
    acc[item.store].push(item);
    return acc;
  }, {} as Record<Store, ShoppingItem[]>);

  // Get stores that have items
  const storesWithItems = Object.keys(itemsByStore) as Store[];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Shopping List</h1>
              <p className="text-sm text-gray-500">
                {user?.attributes?.email || 'Welcome'}
              </p>
            </div>
            <button
              onClick={signOut}
              className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Sign Out
            </button>
          </div>

          {/* Search and filters */}
          <div className="mt-4 space-y-3">
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showCompleted}
                  onChange={(e) => setShowCompleted(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700">Show completed</span>
              </label>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Location selector and stats */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <LocationSelector
            currentStore={currentStore}
            onStoreChange={setCurrentStore}
          />
          <ItemStats items={items} />
        </div>

        {/* Voice input */}
        <div className="mb-6">
          <VoiceInput onCommand={addItem} />
        </div>

        {/* Quick add */}
        <div className="mb-6">
          <QuickAdd onAdd={addItem} />
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="spinner"></div>
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛒</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery
                ? 'No items found'
                : currentStore
                ? `No items for this store`
                : 'Your shopping list is empty'}
            </h3>
            <p className="text-gray-500">
              {searchQuery
                ? 'Try a different search term'
                : 'Add items using voice or the quick add button'}
            </p>
          </div>
        )}

        {/* Store cards */}
        {!loading && storesWithItems.length > 0 && (
          <div className="space-y-6">
            {storesWithItems.map(store => (
              <StoreCard
                key={store}
                store={store}
                items={itemsByStore[store]}
                onItemUpdate={updateItem}
                onItemDelete={deleteItem}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
