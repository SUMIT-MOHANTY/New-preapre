import type { Card } from '../types/card';
import { PriorityBadge } from './PriorityBadge';

interface KanbanCardProps {
  card: Card;
  onEdit: (card: Card) => void;
  onDelete: (id: number) => void;
  onMove: (id: number, newStatus: Card['status']) => void;
}

export function KanbanCard({ card, onEdit, onDelete, onMove }: KanbanCardProps) {
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const handleEdit = () => {
    onEdit(card);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      onDelete(card.id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      {/* Header with priority badge */}
      <div className="flex items-start justify-between mb-2">
        <PriorityBadge priority={card.priority} />
        <div className="flex gap-1">
          <button
            onClick={handleEdit}
            className="p-1 text-gray-400 hover:text-blue-600 rounded"
            title="Edit card"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={handleDelete}
            className="p-1 text-gray-400 hover:text-red-600 rounded"
            title="Delete card"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-gray-900 mb-1">{card.title}</h4>

      {/* Description preview */}
      {card.description && (
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">
          {card.description}
        </p>
      )}

      {/* Footer with date and quick actions */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          {formatDate(card.created_at)}
        </span>
        
        {/* Quick move buttons */}
        <div className="flex gap-1">
          {card.status !== 'todo' && (
            <button
              onClick={() => onMove(card.id, 'todo')}
              className="text-xs px-2 py-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
              title="Move to To Do"
            >
              ←
            </button>
          )}
          {card.status !== 'done' && (
            <button
              onClick={() => onMove(card.id, 'done')}
              className="text-xs px-2 py-1 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded"
              title="Move to Done"
            >
              →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
