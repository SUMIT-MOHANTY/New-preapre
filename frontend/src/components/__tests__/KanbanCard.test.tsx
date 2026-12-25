import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { KanbanCard } from '../KanbanCard'
import type { Card, CardStatus } from '../../types/card'

const mockCard: Card = {
  id: 1,
  title: 'Test Card',
  description: 'Test description',
  status: 'todo',
  priority: 'high',
  created_at: '2024-01-15T10:00:00Z'
}

const mockOnEdit = vi.fn()
const mockOnDelete = vi.fn()
const mockOnMove = vi.fn()

describe('KanbanCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders card with title and description', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    expect(screen.getByText('Test Card')).toBeInTheDocument()
    expect(screen.getByText('Test description')).toBeInTheDocument()
  })

  it('displays correct priority badge for high priority', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    expect(screen.getByText('High')).toBeInTheDocument()
  })

  it('displays correct priority badge for medium priority', () => {
    const mediumCard = { ...mockCard, priority: 'medium' as const }
    render(
      <KanbanCard 
        card={mediumCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    expect(screen.getByText('Medium')).toBeInTheDocument()
  })

  it('displays correct priority badge for low priority', () => {
    const lowCard = { ...mockCard, priority: 'low' as const }
    render(
      <KanbanCard 
        card={lowCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    expect(screen.getByText('Low')).toBeInTheDocument()
  })

  it('calls onEdit when edit button clicked', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    const editButton = screen.getByTitle('Edit card')
    fireEvent.click(editButton)
    
    expect(mockOnEdit).toHaveBeenCalledTimes(1)
    expect(mockOnEdit).toHaveBeenCalledWith(mockCard)
  })

  it('opens delete confirmation modal when delete clicked', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    const deleteButton = screen.getByTitle('Delete card')
    fireEvent.click(deleteButton)
    
    expect(screen.getByText('Delete Card')).toBeInTheDocument()
    expect(screen.getByText(/Are you sure you want to delete/)).toBeInTheDocument()
  })

  it('calls onDelete when delete is confirmed', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    // Open delete modal
    const deleteButton = screen.getByTitle('Delete card')
    fireEvent.click(deleteButton)
    
    // Confirm delete
    const confirmButton = screen.getByRole('button', { name: /delete/i })
    fireEvent.click(confirmButton)
    
    expect(mockOnDelete).toHaveBeenCalledTimes(1)
    expect(mockOnDelete).toHaveBeenCalledWith(1)
  })

  it('shows move buttons for todo status', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    // Should show "Start" button for todo cards
    expect(screen.getByText('Start')).toBeInTheDocument()
  })

  it('shows move buttons for in_progress status', () => {
    const inProgressCard = { ...mockCard, status: 'in_progress' as const }
    render(
      <KanbanCard 
        card={inProgressCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    // Should show "Back" and "Complete" buttons
    expect(screen.getByText('Back')).toBeInTheDocument()
    expect(screen.getByText('Complete')).toBeInTheDocument()
  })

  it('formats the created_at date correctly', () => {
    render(
      <KanbanCard 
        card={mockCard} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
        onMove={mockOnMove} 
      />
    )
    
    // Date should be formatted as 'Jan 15'
    expect(screen.getByText('Jan 15')).toBeInTheDocument()
  })
})
