'use client';

import { useState } from 'react';
import { parseCommand } from '@/utils/nlp';
import { categorizeItem } from '@/utils/storeCategorization';

interface QuickAddProps {
  onAdd: (data: any) => void;
}

export default function QuickAdd({ onAdd }: QuickAddProps) {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || isProcessing) return;

    setIsProcessing(true);

    try {
      // Try to parse as a natural language command
      const command = parseCommand(input);

      if (command?.type === 'add' && command.item) {
        const { primaryStore } = categorizeItem(command.item);
        await onAdd({
          name: command.item,
          quantity: command.quantity,
          store: command.store || primaryStore,
          notes: command.notes,
        });
      } else {
        // If not a command, just add the raw text as an item
        const { primaryStore } = categorizeItem(input);
        await onAdd({
          name: input.trim(),
          store: primaryStore,
        });
      }

      setInput('');
    } catch (error) {
      console.error('Error adding item:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type to add items (e.g., '2 gallons of milk')"
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
          disabled={isProcessing}
        />
        <button
          type="submit"
          disabled={!input.trim() || isProcessing}
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          {isProcessing ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Adding...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Add</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {['Milk', 'Eggs', 'Bread', 'Chicken', 'Apples'].map(item => (
          <button
            key={item}
            onClick={() => {
              const { primaryStore } = categorizeItem(item);
              onAdd({ name: item, store: primaryStore });
            }}
            className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition-colors"
          >
            + {item}
          </button>
        ))}
      </div>
    </div>
  );
}
