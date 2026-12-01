import { describe, it, expect } from 'vitest'
import {
  CATEGORIES,
  getCategoryMeta,
  NO_SHUFFLE_CATEGORIES,
  GROUPED_CATEGORIES,
} from './categories'

describe('CATEGORIES config', () => {
  it('exposes the power AI and cross-border ETF question banks', () => {
    expect(CATEGORIES.map((c) => c.key)).toEqual(['power-ai', 'cross-border-etf'])
  })

  it('returns the power AI metadata', () => {
    const category = getCategoryMeta('power-ai')
    expect(category.long).toBe('电力人工智能')
    expect(category.bankFile).toBe('power-ai-question-bank.json')
  })

  it('configures both categories as grouped and non-shuffled', () => {
    expect(NO_SHUFFLE_CATEGORIES).toEqual(new Set(['power-ai', 'cross-border-etf']))
    expect(GROUPED_CATEGORIES).toEqual(new Set(['power-ai', 'cross-border-etf']))
  })
})
