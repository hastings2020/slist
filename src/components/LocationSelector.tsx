'use client';

import { Store, STORES } from '@/types';

interface LocationSelectorProps {
  currentStore: Store | null;
  onStoreChange: (store: Store | null) => void;
}

export default function LocationSelector({ currentStore, onStoreChange }: LocationSelectorProps) {
  const stores = Object.values(STORES);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center gap-3 mb-3">
        <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
            clipRule="evenodd"
          />
        </svg>
        <h3 className="text-sm font-semibold text-gray-900">I'm shopping at:</h3>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onStoreChange(null)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            currentStore === null
              ? 'bg-gray-800 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Stores
        </button>

        {stores.map(store => (
          <button
            key={store.name}
            onClick={() => onStoreChange(store.name)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentStore === store.name
                ? 'text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            style={{
              backgroundColor: currentStore === store.name ? store.color : undefined,
            }}
          >
            {store.displayName}
          </button>
        ))}
      </div>

      {currentStore && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            📍 Showing items available at {STORES[currentStore].displayName}
          </p>
        </div>
      )}
    </div>
  );
}
