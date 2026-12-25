/**
 * Custom hook for managing card state and operations
 * Provides CRUD operations with loading and error states
 */

import { useState, useEffect, useCallback } from 'react';
import type { Card, CardCreate, CardUpdate, CardStatus } from '../types/card';
import {
  getCards,
  createCard,
  updateCard,
  deleteCard,
  moveCard as moveCardService,
  GetCardsFilter,
  ApiError,
} from '../services/cards';

interface UseCardsReturn {
  cards: Card[];
  loading: boolean;
  error: string | null;
  fetchCards: (filters?: GetCardsFilter) => Promise<void>;
  addCard: (card: CardCreate) => Promise<void>;
  editCard: (id: number, card: CardUpdate) => Promise<void>;
  removeCard: (id: number) => Promise<void>;
  moveCard: (id: number, newStatus: CardStatus) => Promise<void>;
  clearError: () => void;
}

export function useCards(): UseCardsReturn {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const fetchCards = useCallback(async (filters?: GetCardsFilter) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCards(filters);
      setCards(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to fetch cards';
      setError(message);
      console.error('Error fetching cards:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addCard = useCallback(async (card: CardCreate) => {
    setLoading(true);
    setError(null);
    try {
      const newCard = await createCard(card);
      setCards((prev) => [...prev, newCard]);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to create card';
      setError(message);
      console.error('Error creating card:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const editCard = useCallback(async (id: number, card: CardUpdate) => {
    setLoading(true);
    setError(null);
    try {
      const updatedCard = await updateCard(id, card);
      setCards((prev) =>
        prev.map((c) => (c.id === id ? updatedCard : c))
      );
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to update card';
      setError(message);
      console.error('Error updating card:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const removeCard = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await deleteCard(id);
      setCards((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete card';
      setError(message);
      console.error('Error deleting card:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const moveCardHandler = useCallback(async (id: number, newStatus: CardStatus) => {
    setError(null);
    try {
      // Optimistic update
      setCards((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
      );
      const updatedCard = await moveCardService(id, newStatus);
      setCards((prev) =>
        prev.map((c) => (c.id === id ? updatedCard : c))
      );
    } catch (err) {
      // Revert on error
      fetchCards();
      const message = err instanceof ApiError ? err.message : 'Failed to move card';
      setError(message);
      console.error('Error moving card:', err);
      throw err;
    }
  }, [fetchCards]);

  return {
    cards,
    loading,
    error,
    fetchCards,
    addCard,
    editCard,
    removeCard,
    moveCard: moveCardHandler,
    clearError,
  };
}
