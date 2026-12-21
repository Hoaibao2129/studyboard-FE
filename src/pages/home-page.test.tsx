import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HomePage } from './home-page.tsx'

describe('HomePage', () => {
  it('renders the title', () => {
    render(<HomePage />)
    expect(screen.getByRole('heading', { name: 'Study Board' })).toBeInTheDocument()
  })
})
