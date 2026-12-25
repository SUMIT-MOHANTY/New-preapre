export type CardStatus = 'todo' | 'in_progress' | 'done';
export type CardPriority = 'low' | 'medium' | 'high';

export interface Card {
  id: number;
  title: string;
  description?: string;
  status: CardStatus;
  priority: CardPriority;
  created_at: string; // ISO datetime from backend
}

export interface CardCreate {
  title: string;
  description?: string;
  status?: CardStatus;
  priority?: CardPriority;
}

export interface CardUpdate {
  title?: string;
  description?: string;
  status?: CardStatus;
  priority?: CardPriority;
}
