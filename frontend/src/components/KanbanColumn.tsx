import type { Card, CardStatus } from '../types/card';
import { KanbanCard } from './KanbanCard';

interface KanbanColumnProps {
  title: string;
  status: CardStatus;
  cards: Card[];
  onCardEdit: (card: Card) => void;
  onCardDelete: (id: number) => void;
  onCardMove: (id: number, newStatus: CardStatus) => void;
}

const statusColors: Record<CardStatus, { bg: string; border: string; header: string }> = {
  todo: {
    bg: 'bg-gray-50',
    border: 'border-gray-200',
    header: 'bg-gray-100 text-gray-700',
  },
  in_progress: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    header: 'bg-blue-100 text-blue-700',
  },
  done: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    header: 'bg-green-100 text-green-700',
  },
};

const statusIcons: Record<CardStatus, string> = {
  todo: '📋',
  in_progress: '🔨',
  done: '✅',
};

export function KanbanColumn({ title, status, cards, onCardEdit, onCardDelete, onCardMove }: KanbanColumnProps) {
  const colors = statusColors[status];

  return (
    <div className={`flex flex-col rounded-lg border ${colors.border} ${colors.bg} min-h-[500px]`}>
      {/* Column Header */}
      <div className={`px-4 py-3 rounded-t-lg ${colors.header} font-semibold flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <span>{statusIcons[status]}</span>
          <span>{title}</span>
        </div>
        <span className="text-sm font-normal opacity-75">
          {cards.length}
        </span>
      </div>

      {/* Cards Container */}
      <div className="flex-1 p-3 space-y-3">
        {cards.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            No cards
          </div>
        ) : (
          cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              onEdit={onCardEdit}
              onDelete={onCardDelete}
              onMove={onCardMove}
            />
          ))
        )}
      </div>
    </div>
  );
}
