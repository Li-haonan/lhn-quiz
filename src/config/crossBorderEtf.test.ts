import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseCrossBorderEtfMarkdown } from '../../scripts/parse-cross-border-etf-markdown'
import { getCategoryMeta } from './categories'
import { findLeafByCategory } from './courseTree'
import {
  getAllGroups,
  getQuestionsByGroup,
  invalidateCache,
  loadQuestionBank,
  searchQuestions,
} from '../services/quizEngine'
import { isMultiAnswerCorrect } from '../utils/multiAnswer'

const category = 'cross-border-etf'
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const source = read('../../data/raw/cross-border-etf/course.md')

afterEach(() => {
  invalidateCache(category)
  vi.unstubAllGlobals()
})

describe('跨境ETF实操课', () => {
  it('保留盘口表、稳定 ID、答案和逐步解析，并与生成文件一致', () => {
    const questions = parseCrossBorderEtfMarkdown(source)
    expect(questions).toEqual(JSON.parse(read('../../public/cross-border-etf-question-bank.json')))
    expect(questions).toHaveLength(42)
    expect(new Set(questions.map((q) => q.id)).size).toBe(42)
    expect(questions.filter((q) => q.multiAnswer)).toHaveLength(2)
    const quote = questions.find((q) => q.id === 'cross-border-etf-02-q01')
    expect(quote?.stem).toContain('| 卖一 | 1.203 | 400 |')
    expect(quote?.answerText).toBe('1.2042 元')
    expect(quote?.explanation).toContain('1,204.20')
    expect(isMultiAnswerCorrect('DCA', 'ACD')).toBe(true)
    expect(isMultiAnswerCorrect('AC', 'ACD')).toBe(false)
  })

  it('拒绝重复题号、坏答案与遗漏解析', () => {
    expect(() => parseCrossBorderEtfMarkdown(source.replace('**02.', '**01.'))).toThrow(/重复题号/)
    expect(() => parseCrossBorderEtfMarkdown(source.replace('答案：B', '答案：BB'))).toThrow(
      /不符合规范/,
    )
    expect(() => parseCrossBorderEtfMarkdown(source.replace('解析：', '说明：'))).toThrow(/缺少/)
  })

  it('走现有分类加载、章节分组与搜索路径', async () => {
    const bank = parseCrossBorderEtfMarkdown(source)
    const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => bank })
    vi.stubGlobal('fetch', fetch)
    expect(findLeafByCategory(category)?.label).toBe('跨境ETF交易入门实操')
    expect(await loadQuestionBank(category)).toEqual(bank)
    expect(fetch).toHaveBeenCalledWith('/cross-border-etf-question-bank.json')
    const order = getCategoryMeta(category).groupOrder!
    expect(order).toHaveLength(7)
    expect(
      getAllGroups(category)
        .map((g) => g.groupId)
        .sort(),
    ).toEqual(order)
    expect(order.map((id) => getQuestionsByGroup(id, category).length)).toEqual(Array(7).fill(6))
    expect(searchQuestions('1.2042').some((q) => q.id === 'cross-border-etf-02-q01')).toBe(true)
  })
})
