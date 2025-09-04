import { HighlightItemType, type HighlightItem } from '@/types/log'
import { minBy } from 'lodash-es'

export function generateHighlightItems(text: string, keywords: string[]): HighlightItem[] {
  if (keywords.length === 0 || !text) {
    return [{ type: HighlightItemType.Text, content: text || '' }]
  }

  // 过滤并按长度降序排序关键词，避免短词优先匹配
  const sortedKeywords = keywords.filter((k) => k.length > 0).sort((a, b) => b.length - a.length)

  if (sortedKeywords.length === 0) {
    return [{ type: HighlightItemType.Text, content: text }]
  }

  const parts: HighlightItem[] = []
  let currentIndex = 0

  while (currentIndex < text.length) {
    const matches = sortedKeywords
      .map((keyword) => ({
        keyword,
        loc: text.indexOf(keyword, currentIndex),
      }))
      .filter(({ loc }) => loc !== -1)

    if (matches.length === 0) {
      parts.push({
        type: HighlightItemType.Text,
        content: text.slice(currentIndex),
      })
      break
    }

    const minMatch = minBy(matches, ({ loc }) => loc)!

    const nonHighlightContent = text.slice(currentIndex, minMatch.loc)
    const highlightContent = minMatch.keyword
    if (nonHighlightContent.length > 0) {
      parts.push({
        type: HighlightItemType.Text,
        content: nonHighlightContent,
      })
    }
    parts.push({
      type: HighlightItemType.Highlight,
      content: highlightContent,
    })

    currentIndex = minMatch.loc + minMatch.keyword.length
  }

  return parts
}
