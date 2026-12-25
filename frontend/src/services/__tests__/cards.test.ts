import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCards, createCard, updateCard, deleteCard, getCardById, moveCard, cardService } from '../cards';
import { apiClient } from '../api';
import type { Card, CardCreate, CardUpdate, CardStatus } from '../../types/card';

// Mock the apiClient
vi.mock('../api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('Card Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockCard: Card = {
    id: 1,
    title: 'Test Card',
    description: 'Test description',
    status: 'todo',
    priority: 'high',
    created_at: '2024-01-15T10:00:00Z',
  };

  describe('getCards', () => {
    it('fetches all cards without filters', async () => {
      const mockCards = [mockCard];
      vi.mocked(apiClient.get).mockResolvedValueOnce(mockCards);

      const result = await getCards();

      expect(apiClient.get).toHaveBeenCalledWith('/api/cards', {});
      expect(result).toEqual(mockCards);
    });

    it('fetches cards with status filter', async () => {
      const mockCards = [{ ...mockCard, status: 'done' as CardStatus }];
      vi.mocked(apiClient.get).mockResolvedValueOnce(mockCards);

      const result = await getCards({ status: 'done' });

      expect(apiClient.get).toHaveBeenCalledWith('/api/cards', { status: 'done' });
      expect(result).toEqual(mockCards);
    });

    it('fetches cards with priority filter', async () => {
      vi.mocked(apiClient.get).mockResolvedValueOnce([mockCard]);

      await getCards({ priority: 'high' });

      expect(apiClient.get).toHaveBeenCalledWith('/api/cards', { priority: 'high' });
    });

    it('fetches cards with multiple filters', async () => {
      vi.mocked(apiClient.get).mockResolvedValueOnce([mockCard]);

      await getCards({ status: 'todo', priority: 'high' });

      expect(apiClient.get).toHaveBeenCalledWith('/api/cards', { status: 'todo', priority: 'high' });
    });
  });

  describe('createCard', () => {
    it('creates a card with defaults', async () => {
      const cardData: CardCreate = { title: 'New Card' };
      vi.mocked(apiClient.post).mockResolvedValueOnce(mockCard);

      const result = await createCard(cardData);

      expect(apiClient.post).toHaveBeenCalledWith('/api/cards', {
        title: 'New Card',
        status: 'todo',
        priority: 'medium',
      });
      expect(result).toEqual(mockCard);
    });

    it('creates a card with provided values', async () => {
      const cardData: CardCreate = {
        title: 'New Card',
        description: 'A description',
        status: 'in_progress',
        priority: 'low',
      };
      vi.mocked(apiClient.post).mockResolvedValueOnce(mockCard);

      await createCard(cardData);

      expect(apiClient.post).toHaveBeenCalledWith('/api/cards', cardData);
    });
  });

  describe('updateCard', () => {
    it('updates a card with partial data', async () => {
      const updateData: CardUpdate = { title: 'Updated Title' };
      const updatedCard = { ...mockCard, ...updateData };
      vi.mocked(apiClient.patch).mockResolvedValueOnce(updatedCard);

      const result = await updateCard(1, updateData);

      expect(apiClient.patch).toHaveBeenCalledWith('/api/cards/1', updateData);
      expect(result).toEqual(updatedCard);
    });
  });

  describe('deleteCard', () => {
    it('deletes a card by id', async () => {
      vi.mocked(apiClient.delete).mockResolvedValueOnce(undefined);

      await deleteCard(1);

      expect(apiClient.delete).toHaveBeenCalledWith('/api/cards/1');
    });
  });

  describe('getCardById', () => {
    it('fetches a single card by id', async () => {
      vi.mocked(apiClient.get).mockResolvedValueOnce(mockCard);

      const result = await getCardById(1);

      expect(apiClient.get).toHaveBeenCalledWith('/api/cards/1');
      expect(result).toEqual(mockCard);
    });
  });

  describe('moveCard', () => {
    it('moves a card to a new status', async () => {
      const movedCard = { ...mockCard, status: 'done' as CardStatus };
      vi.mocked(apiClient.patch).mockResolvedValueOnce(movedCard);

      const result = await moveCard(1, 'done');

      expect(apiClient.patch).toHaveBeenCalledWith('/api/cards/1', { status: 'done' });
      expect(result).toEqual(movedCard);
    });
  });

  describe('cardService object', () => {
    it('exports all methods', () => {
      expect(cardService.getCards).toBe(getCards);
      expect(cardService.createCard).toBe(createCard);
      expect(cardService.updateCard).toBe(updateCard);
      expect(cardService.deleteCard).toBe(deleteCard);
      expect(cardService.getCardById).toBe(getCardById);
      expect(cardService.moveCard).toBe(moveCard);
    });
  });
});
