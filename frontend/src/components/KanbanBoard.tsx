import { useState, useMemo } from 'react';
import { KanbanColumn } from './KanbanColumn';
import { SearchBar } from './SearchBar';
import { CreateCardModal } from './CreateCardModal';
import { useCards } from '../hooks/useCards';
import type { Card, CardStatus } from '../types/card';

const COLUMNS: { title: string; status: CardStatus }[] = [
  { title: 'To Do', status: 'todo' },
  { title: 'In Progress', status: 'in_progress' },
  { title: 'Done', status: 'done' },
];

export function KanbanBoard() {
  const {
    cards,
    loading,
    error,
    addCard,
    editCard,
    removeCard,
    refreshCards,
    moveCard,
  } = useCards();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter cards by search query
  const filteredCards = useMemo(() => {
    if (!searchQuery.trim()) return cards;
    return cards.filter((card) =>
      card.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [cards, searchQuery]);

  // Group cards by status
  const cardsByColumn = useMemo(() => {
    return COLUMNS.reduce(
      (acc, col) => {
        acc[col.status] = filteredCards.filter((card) => card.status === col.status);
        return acc;
      },
      {} as Record<CardStatus, Card[]>
    );
  }, [filteredCards]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCardMove = (cardId: number, newStatus: CardStatus) => {
    moveCard(cardId, newStatus);
  };

  const handleCardEdit = (card: Card) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  const handleCardDelete = (cardId: number) => {
    removeCard(cardId);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCard(null);
  };

  const handleModalSubmit = async (cardData: { title: string; description?: string; priority: 'low' | 'medium' | 'high'; status: CardStatus }) => {
    if (editingCard) {
      await editCard(editingCard.id, cardData);
    } else {
      await addCard(cardData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-gray-900">PulseBoard</h1>
          <button
            onClick={() => {
              setEditingCard(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            + Add Card
          </button>
        </div>
        <SearchBar onSearch={handleSearch} />
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">Error: {error}</p>
          <button
            onClick={refreshCards}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && !error && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading cards...</span>
        </div>
      )}

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {COLUMNS.map((column) => (
          <KanbanColumn
            key={column.status}
            title={column.title}
            status={column.status}
            cards={cardsByColumn[column.status] || []}
            onCardMove={handleCardMove}
            onCardEdit={handleCardEdit}
            onCardDelete={handleCardDelete}
          />
        ))}
      </div>

      {/* Create/Edit Card Modal */}
      {isModalOpen && (
        <CreateCardModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          card={editingCard}
        />
      )}
    </div>
  );
}
