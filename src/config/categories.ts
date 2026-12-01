import type { Category, SubBankMeta } from '../types/question'

export interface CategoryMeta {
  key: Category
  short: string
  long: string
  desc: string
  icon: string
  bankFile: string
  groupOrder?: string[]
  groupViewTitle?: string
  groupViewHint?: string
  subBanks?: SubBankMeta[]
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'power-ai',
    short: '电力人工智能',
    long: '电力人工智能',
    desc: '889题 · 单选/多选/判断 · 2026年南京市职工技能大赛题库',
    icon: '电',
    bankFile: 'power-ai-question-bank.json',
    groupOrder: ['power-ai-single', 'power-ai-multi', 'power-ai-judge'],
    groupViewTitle: '题型',
    groupViewHint: '按单选题、多选题和判断题分类练习。',
  },
  {
    key: 'cross-border-etf',
    short: '跨境ETF',
    long: '跨境ETF交易入门实操',
    desc: '7 课 · 模拟盘口、做T与套利闭环',
    icon: '基',
    bankFile: 'cross-border-etf-question-bank.json',
    groupOrder: Array.from({ length: 7 }, (_, i) => `cross-border-etf-0${i + 1}`),
    groupViewTitle: '实操课程',
    groupViewHint: '建议从第 01 课顺序练习。全部行情均为模拟。',
  },
]

const CATEGORY_MAP: Record<Category, CategoryMeta> = CATEGORIES.reduce(
  (acc, c) => {
    acc[c.key] = c
    return acc
  },
  {} as Record<Category, CategoryMeta>,
)

export function getCategoryMeta(cat: Category): CategoryMeta {
  return CATEGORY_MAP[cat]
}

export const NO_SHUFFLE_CATEGORIES: ReadonlySet<Category> = new Set([
  'power-ai',
  'cross-border-etf',
])

export const GROUPED_CATEGORIES: ReadonlySet<Category> = new Set(['power-ai', 'cross-border-etf'])
