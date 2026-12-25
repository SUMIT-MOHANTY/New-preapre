import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { PriorityBadge } from '../PriorityBadge'
import type { CardPriority } from '../../types/card'

describe('PriorityBadge', () => {
  it('renders high priority with correct styling', () => {
    render(<PriorityBadge priority="high" />)
    const badge = screen.getByText('High')
    expect(badge).toBeInTheDocument()
    expect(badge.className).toContain('bg-red-100')
    expect(badge.className).toContain('text-red-800')
  })

  it('renders medium priority with correct styling', () => {
    render(<PriorityBadge priority="medium" />)
    const badge = screen.getByText('Medium')
    expect(badge).toBeInTheDocument()
    expect(badge.className).toContain('bg-yellow-100')
    expect(badge.className).toContain('text-yellow-800')
  })

  it('renders low priority with correct styling', () => {
    render(<PriorityBadge priority="low" />)
    const badge = screen.getByText('Low')
    expect(badge).toBeInTheDocument()
    expect(badge.className).toContain('bg-blue-100')
    expect(badge.className).toContain('text-blue-800')
  })

  it('has rounded-full and border classes', () => {
    render(<PriorityBadge priority="high" />)
    const badge = screen.getByText('High')
    expect(badge.className).toContain('rounded-full')
    expect(badge.className).toContain('border')
  })
})
