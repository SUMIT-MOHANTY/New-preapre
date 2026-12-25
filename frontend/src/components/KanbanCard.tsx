import { useState } from 'react';
import type { Card, CardStatus } from '../types/card';
import { PriorityBadge } from './PriorityBadge';
import { MoveButtons } from './MoveButtons';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface KanbanCardProps {
  card: Card;
  onEdit: (card: Card) => void;
  onDelete: (id: number) => void;
  onMove: (id: number, newStatus: CardStatus) => void;
}

export function KanbanCard({ card, onEdit, onDelete, onMove }: KanbanCardProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    setIsDeleteModalOpen(false);
    onDelete(card.id);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
  };

  const handleMove = (newStatus: CardStatus) => {
    onMove(card.id, newStatus);
  };

  return (
    <>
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
              onClick={handleDeleteClick}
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

        {/* Footer with date and move buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-400">
            {formatDate(card.created_at)}
          </span>
          
          {/* Move Next / Move Back buttons */}
          <MoveButtons
            currentStatus={card.status}
            onMove={handleMove}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        cardTitle={card.title}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}
