import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Question } from '../src/types/question'

const category = 'cross-border-etf'
const source = 'data/raw/cross-border-etf/course.md'
const fromRoot = (file: string) => fileURLToPath(new URL('../' + file, import.meta.url))

export function parseCrossBorderEtfMarkdown(markdown: string): Question[] {
  const questions: Question[] = []
  const ids = new Set<string>()
  const groups = new Set<string>()
  const stems = new Set<string>()
  const fail = (message: string): never => {
    throw new Error(`${source}: ${message}`)
  }

  const chapters = markdown
    .replace(/\r\n/g, '\n')
    .split(/(?=^## )/m)
    .slice(1)
  if (!chapters.length) fail('没有章节')
  for (const chapter of chapters) {
    const [header, ...lines] = chapter.split('\n')
    const [, chapterNumber, title] = /^## (\d{2}) (.+)$/.exec(header) ?? fail(header)
    const groupId = `${category}-${chapterNumber}`
    if (groups.has(groupId)) fail(`重复章节 ${groupId}`)
    groups.add(groupId)
    const blocks = lines
      .join('\n')
      .trim()
      .split(/(?=^\*\*\d{2}\. )/m)
      .filter(Boolean)
    if (!blocks.length) fail(`空章节 ${header}`)
    for (const block of blocks) {
      const [, number, firstLine, body] =
        /^\*\*(\d{2})\. (.+)\*\*\n([\s\S]+)$/.exec(block.trim()) ?? fail(block.slice(0, 100))
      const id = `${groupId}-q${number}`
      if (ids.has(id)) fail(`重复题号 ${id}`)
      ids.add(id)
      const [, rawStem, rawOptions, answerKey, explanation] =
        /^([\s\S]*?)((?:^[A-D]\. .+\n){4})\n*答案：([A-D]+)\n+解析：([\s\S]+)$/m.exec(body) ??
        fail(`${id} 缺少四个选项、答案或解析`)
      const stem = [firstLine, rawStem.trim()].filter(Boolean).join('\n\n')
      if (stems.has(stem)) fail(`重复题干 ${id}`)
      stems.add(stem)
      const options = rawOptions
        .trim()
        .split('\n')
        .map((line) => ({
          key: line[0],
          text: line.slice(3).trim(),
        }))
      const multiAnswer = answerKey.length > 1
      if (
        options.map((option) => option.key).join('') !== 'ABCD' ||
        options.some((option) => !option.text) ||
        new Set(answerKey).size !== answerKey.length ||
        firstLine.endsWith('（多选）') !== multiAnswer ||
        !explanation.trim()
      ) {
        fail(`${id} 选项、答案、题型或解析不符合规范`)
      }
      questions.push({
        id,
        category,
        groupId,
        groupTitle: `${chapterNumber} ${title}`,
        numberInGroup: Number(number),
        stem,
        options,
        answerKey,
        answerText: options
          .filter((option) => answerKey.includes(option.key))
          .map((option) => option.text)
          .join('、'),
        translation: '',
        explanation: explanation.trim(),
        grammarPoints: [],
        tags: [title.split('｜')[0]],
        source: { file: source, group: groupId, position: Number(number) },
        status: 'ready',
        multiAnswer,
        questionType: multiAnswer ? 'multi' : 'single',
      })
    }
  }
  return questions
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const questions = parseCrossBorderEtfMarkdown(readFileSync(fromRoot(source), 'utf8'))
  writeFileSync(
    fromRoot('public/cross-border-etf-question-bank.json'),
    JSON.stringify(questions, null, 2) + '\n',
  )
  console.log(`[cross-border-etf] ${questions.length} 题`)
}
