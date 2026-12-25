import type { CardStatus } from '../types/card';

interface MoveButtonsProps {
  currentStatus: CardStatus;
  onMove: (newStatus: CardStatus) => void;
}

const statusFlow: CardStatus[] = ['todo', 'in_progress', 'done'];

export function MoveButtons({ currentStatus, onMove }: MoveButtonsProps) {
  const currentIndex = statusFlow.indexOf(currentStatus);
  const canMoveBack = currentIndex > 0;
  const canMoveNext = currentIndex < statusFlow.length - 1;

  const handleMoveBack = () => {
    if (canMoveBack) {
      onMove(statusFlow[currentIndex - 1]);
    }
  };

  const handleMoveNext = () => {
    if (canMoveNext) {
      onMove(statusFlow[currentIndex + 1]);
    }
  };

  return (
    <div className="flex gap-1">
      {/* Move Back button - disabled at todo */}
      <button
        onClick={handleMoveBack}
        disabled={!canMoveBack}
        className="text-xs px-2 py-1 rounded font-medium transition-colors
          disabled:text-gray-300 disabled:cursor-not-allowed
          text-gray-500 hover:text-blue-600 hover:bg-blue-50"
        title={canMoveBack ? 'Move to previous column' : 'Already at first column'}
      >
        ← Back
      </button>
      
      {/* Move Next button - disabled at done */}
      <button
        onClick={handleMoveNext}
        disabled={!canMoveNext}
        className="text-xs px-2 py-1 rounded font-medium transition-colors
          disabled:text-gray-300 disabled:cursor-not-allowed
          text-gray-500 hover:text-green-600 hover:bg-green-50"
        title={canMoveNext ? 'Move to next column' : 'Already at last column'}
      >
        Next →
      </button>
    </div>
  );
}
