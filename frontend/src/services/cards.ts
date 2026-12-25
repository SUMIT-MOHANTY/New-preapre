/**
 * Card service layer - API functions for card CRUD operations
 * Interfaces with the FastAPI backend card endpoints
 */

import { apiClient } from './api';
import type { Card, CardCreate, CardUpdate, CardStatus } from '../types/card';

/**
 * Filter parameters for getCards
 */
export interface GetCardsFilter {
  status?: CardStatus;
  priority?: string;
  query?: string;
}

/**
 * Get all cards with optional filtering
 * GET /api/cards
 * @param filters - Optional filters for status, priority, and search query
 * @returns Promise<Card[]>
 */
export async function getCards(filters?: GetCardsFilter): Promise<Card[]> {
  const params: Record<string, string> = {};
  
  if (filters?.status) {
    params.status = filters.status;
  }
  if (filters?.priority) {
    params.priority = filters.priority;
  }
  // Note: backend only supports status and priority, not general query
  
  return apiClient.get<Card[]>('/api/cards', params);
}

/**
 * Get filtered cards by status
 * GET /api/cards?status={status}
 * @param status - Card status to filter by
 * @returns Promise<Card[]>
 */
export async function getCardsFiltered(status: CardStatus): Promise<Card[]> {
  return getCards({ status });
}

/**
 * Create a new card
 * POST /api/cards
 * @param card - Card creation data
 * @returns Promise<Card> with id and created_at populated
 */
export async function createCard(card: CardCreate): Promise<Card> {
  // Ensure defaults match backend if not provided
  const cardWithDefaults: CardCreate = {
    status: 'todo',
    priority: 'medium',
    ...card,
  };
  
  return apiClient.post<Card>('/api/cards', cardWithDefaults);
}

/**
 * Update an existing card (partial update)
 * PATCH /api/cards/{card_id}
 * @param id - Card ID to update
 * @param card - Partial card update data
 * @returns Promise<Card> updated card
 */
export async function updateCard(id: number, card: CardUpdate): Promise<Card> {
  return apiClient.patch<Card>(`/api/cards/${id}`, card);
}

/**
 * Delete a card by ID
 * DELETE /api/cards/{card_id}
 * @param id - Card ID to delete
 * @returns Promise<void>
 */
export async function deleteCard(id: number): Promise<void> {
  return apiClient.delete<void>(`/api/cards/${id}`);
}

/**
 * Get a single card by ID
 * GET /api/cards/{card_id}
 * @param id - Card ID to retrieve
 * @returns Promise<Card>
 */
export async function getCardById(id: number): Promise<Card> {
  return apiClient.get<Card>(`/api/cards/${id}`);
}

/**
 * Move a card to a different status (convenience method)
 * PATCH /api/cards/{card_id} with status update
 * @param id - Card ID
 * @param newStatus - New status value
 * @returns Promise<Card> updated card
 */
export async function moveCard(id: number, newStatus: CardStatus): Promise<Card> {
  return updateCard(id, { status: newStatus });
}

/**
 * Export all card service functions as an object
 */
export const cardService = {
  getCards,
  getCardsFiltered,
  getCardById,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
};

export default cardService;
