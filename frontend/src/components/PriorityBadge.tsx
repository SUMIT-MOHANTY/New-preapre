import type { CardPriority } from '../types/card';

interface PriorityBadgeProps {
  priority: CardPriority;
}

const priorityClasses: Record<CardPriority, string> = {
  low: 'bg-blue-100 text-blue-800 border-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-red-100 text-red-800 border-red-200',
};

const priorityLabels: Record<CardPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${priorityClasses[priority]}`}
    >
      {priorityLabels[priority]}
    </span>
  );
}
