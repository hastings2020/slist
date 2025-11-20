'use client';

import { ShoppingItem, Store, STORES } from '@/types';
import { useMemo } from 'react';

interface ItemStatsProps {
  items: ShoppingItem[];
}

export default function ItemStats({ items }: ItemStatsProps) {
  const stats = useMemo(() => {
    const total = items.length;
    const completed = items.filter(item => item.completed).length;
    const active = total - completed;

    // Count items per store
    const byStore: Record<Store, number> = {} as Record<Store, number>;
    items.forEach(item => {
      if (!item.completed) {
        byStore[item.store] = (byStore[item.store] || 0) + 1;
      }
    });

    // Get top stores
    const topStores = Object.entries(byStore)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([store, count]) => ({
        store: store as Store,
        count,
      }));

    return {
      total,
      completed,
      active,
      topStores,
    };
  }, [items]);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Shopping Stats</h3>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
          <p className="text-xs text-gray-500">Active</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          <p className="text-xs text-gray-500">Done</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-600">{stats.total}</p>
          <p className="text-xs text-gray-500">Total</p>
        </div>
      </div>

      {stats.topStores.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-500 mb-2">Items by store:</p>
          <div className="space-y-2">
            {stats.topStores.map(({ store, count }) => {
              const storeInfo = STORES[store];
              const percentage = (count / stats.active) * 100;

              return (
                <div key={store} className="flex items-center gap-2">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-700">
                        {storeInfo.displayName}
                      </span>
                      <span className="text-xs text-gray-500">{count}</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: storeInfo.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
