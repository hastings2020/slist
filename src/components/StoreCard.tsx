'use client';

import { useState } from 'react';
import { useSwipeable } from 'react-swipeable';
import { ShoppingItem, Store, STORES } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

interface StoreCardProps {
  store: Store;
  items: ShoppingItem[];
  onItemUpdate: (id: string, updates: Partial<ShoppingItem>) => Promise<void>;
  onItemDelete: (id: string) => Promise<void>;
}

export default function StoreCard({ store, items, onItemUpdate, onItemDelete }: StoreCardProps) {
  const storeInfo = STORES[store];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const activeItems = items.filter(item => !item.completed);
  const completedItems = items.filter(item => item.completed);

  const handleToggleComplete = async (item: ShoppingItem) => {
    await onItemUpdate(item.id, { completed: !item.completed });
  };

  const startEdit = (item: ShoppingItem) => {
    setEditingId(item.id);
    setEditValue(item.name);
  };

  const saveEdit = async (id: string) => {
    if (editValue.trim()) {
      await onItemUpdate(id, { name: editValue.trim() });
    }
    setEditingId(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-md overflow-hidden"
    >
      {/* Store header */}
      <div
        className="px-6 py-4"
        style={{ backgroundColor: storeInfo.color }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">
            {storeInfo.displayName}
          </h3>
          <div className="bg-white bg-opacity-30 backdrop-blur-sm px-3 py-1 rounded-full">
            <span className="text-sm font-semibold text-white">
              {activeItems.length} {activeItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>
      </div>

      {/* Items list */}
      <div className="divide-y divide-gray-200">
        <AnimatePresence>
          {activeItems.map(item => (
            <ItemRow
              key={item.id}
              item={item}
              isEditing={editingId === item.id}
              editValue={editValue}
              onEditValueChange={setEditValue}
              onToggleComplete={handleToggleComplete}
              onStartEdit={startEdit}
              onSaveEdit={saveEdit}
              onCancelEdit={cancelEdit}
              onDelete={onItemDelete}
            />
          ))}
        </AnimatePresence>

        {/* Completed items */}
        {completedItems.length > 0 && (
          <div className="px-6 py-4 bg-gray-50">
            <h4 className="text-sm font-medium text-gray-500 mb-3">
              Completed ({completedItems.length})
            </h4>
            <div className="space-y-2">
              <AnimatePresence>
                {completedItems.map(item => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    isEditing={false}
                    editValue=""
                    onEditValueChange={() => {}}
                    onToggleComplete={handleToggleComplete}
                    onStartEdit={() => {}}
                    onSaveEdit={() => {}}
                    onCancelEdit={() => {}}
                    onDelete={onItemDelete}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface ItemRowProps {
  item: ShoppingItem;
  isEditing: boolean;
  editValue: string;
  onEditValueChange: (value: string) => void;
  onToggleComplete: (item: ShoppingItem) => void;
  onStartEdit: (item: ShoppingItem) => void;
  onSaveEdit: (id: string) => void;
  onCancelEdit: () => void;
  onDelete: (id: string) => void;
}

function ItemRow({
  item,
  isEditing,
  editValue,
  onEditValueChange,
  onToggleComplete,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: ItemRowProps) {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const handlers = useSwipeable({
    onSwiping: (eventData) => {
      if (eventData.dir === 'Left') {
        setSwipeOffset(Math.max(eventData.deltaX, -100));
      }
    },
    onSwipedLeft: () => {
      if (swipeOffset < -50) {
        handleDelete();
      } else {
        setSwipeOffset(0);
      }
    },
    onSwiped: () => {
      if (swipeOffset > -50) {
        setSwipeOffset(0);
      }
    },
    trackMouse: false,
    trackTouch: true,
  });

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete(item.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="relative"
    >
      {/* Delete button revealed on swipe */}
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-red-500 flex items-center justify-center">
        <button
          onClick={handleDelete}
          className="text-white font-medium"
        >
          Delete
        </button>
      </div>

      {/* Item content */}
      <div
        {...handlers}
        className={`relative bg-white px-6 py-4 transition-transform ${
          isDeleting ? 'opacity-50' : ''
        }`}
        style={{ transform: `translateX(${swipeOffset}px)` }}
      >
        <div className="flex items-center gap-4">
          {/* Checkbox */}
          <button
            onClick={() => onToggleComplete(item)}
            className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
              item.completed
                ? 'bg-green-500 border-green-500'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            {item.completed && (
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>

          {/* Item details */}
          <div className="flex-1">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => onEditValueChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSaveEdit(item.id);
                    if (e.key === 'Escape') onCancelEdit();
                  }}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
                <button
                  onClick={() => onSaveEdit(item.id)}
                  className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={onCancelEdit}
                  className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  {item.quantity && (
                    <span className="text-sm font-semibold text-gray-700">
                      {item.quantity}×
                    </span>
                  )}
                  <p
                    className={`text-base ${
                      item.completed ? 'line-through text-gray-400' : 'text-gray-900'
                    }`}
                  >
                    {item.name}
                  </p>
                </div>
                {item.notes && (
                  <p className="text-sm text-gray-500 mt-1">{item.notes}</p>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          {!isEditing && !item.completed && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onStartEdit(item)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                aria-label="Edit item"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
