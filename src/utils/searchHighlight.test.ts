import { describe, expect, test } from 'vitest'
import { generateHighlightItems } from './searchHighlight'
import { HighlightItemType } from '@/types/log'

describe('generateHighlightItems', () => {
  test('空关键词数组应该返回纯文本', () => {
    const result = generateHighlightItems('hello world', [])
    expect(result).toStrictEqual([{ type: HighlightItemType.Text, content: 'hello world' }])
  })

  test('空文本应该返回空字符串文本项', () => {
    const result = generateHighlightItems('', ['error'])
    expect(result).toStrictEqual([{ type: HighlightItemType.Text, content: '' }])
  })

  test('基本多关键词匹配示例', () => {
    const result = generateHighlightItems('abcdef123456', ['bcd', '123'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Text, content: 'a' },
      { type: HighlightItemType.Highlight, content: 'bcd' },
      { type: HighlightItemType.Text, content: 'ef' },
      { type: HighlightItemType.Highlight, content: '123' },
      { type: HighlightItemType.Text, content: '456' },
    ])
  })

  test('单个关键词匹配', () => {
    const result = generateHighlightItems('hello error world', ['error'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Text, content: 'hello ' },
      { type: HighlightItemType.Highlight, content: 'error' },
      { type: HighlightItemType.Text, content: ' world' },
    ])
  })

  test('关键词在开头', () => {
    const result = generateHighlightItems('error message', ['error'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Highlight, content: 'error' },
      { type: HighlightItemType.Text, content: ' message' },
    ])
  })

  test('关键词在结尾', () => {
    const result = generateHighlightItems('unexpected error', ['error'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Text, content: 'unexpected ' },
      { type: HighlightItemType.Highlight, content: 'error' },
    ])
  })

  test('完全匹配', () => {
    const result = generateHighlightItems('error', ['error'])
    expect(result).toStrictEqual([{ type: HighlightItemType.Highlight, content: 'error' }])
  })

  test('连续关键词匹配', () => {
    const result = generateHighlightItems('errorerror', ['error'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Highlight, content: 'error' },
      { type: HighlightItemType.Highlight, content: 'error' },
    ])
  })

  test('重叠关键词 - 长关键词优先', () => {
    const result = generateHighlightItems('javascript', ['java', 'javascript'])
    expect(result).toStrictEqual([{ type: HighlightItemType.Highlight, content: 'javascript' }])
  })

  test('多个相同关键词出现', () => {
    const result = generateHighlightItems('error test error', ['error'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Highlight, content: 'error' },
      { type: HighlightItemType.Text, content: ' test ' },
      { type: HighlightItemType.Highlight, content: 'error' },
    ])
  })

  test('包含空字符串的关键词应该被过滤', () => {
    const result = generateHighlightItems('hello world', ['hello', '', 'world'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Highlight, content: 'hello' },
      { type: HighlightItemType.Text, content: ' ' },
      { type: HighlightItemType.Highlight, content: 'world' },
    ])
  })

  test('没有找到匹配时应该返回纯文本', () => {
    const result = generateHighlightItems('hello world', ['error', 'warning'])
    expect(result).toStrictEqual([{ type: HighlightItemType.Text, content: 'hello world' }])
  })

  test('null 或 undefined 文本处理', () => {
    const result1 = generateHighlightItems(null as any, ['error'])
    expect(result1).toStrictEqual([{ type: HighlightItemType.Text, content: '' }])

    const result2 = generateHighlightItems(undefined as any, ['error'])
    expect(result2).toStrictEqual([{ type: HighlightItemType.Text, content: '' }])
  })

  test('特殊字符匹配', () => {
    const result = generateHighlightItems('array[index]test', ['[index]'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Text, content: 'array' },
      { type: HighlightItemType.Highlight, content: '[index]' },
      { type: HighlightItemType.Text, content: 'test' },
    ])
  })

  test('关键词按长度排序验证 - 避免短词优先匹配', () => {
    const result = generateHighlightItems('className', ['class', 'className'])
    expect(result).toStrictEqual([{ type: HighlightItemType.Highlight, content: 'className' }])
  })

  test('位置优先于长度的情况', () => {
    const result = generateHighlightItems('abtest', ['ab', 'test'])
    expect(result).toStrictEqual([
      { type: HighlightItemType.Highlight, content: 'ab' },
      { type: HighlightItemType.Highlight, content: 'test' },
    ])
  })
})
