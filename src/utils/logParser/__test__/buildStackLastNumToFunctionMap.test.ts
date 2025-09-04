import { describe, test, expect } from 'vitest'
import { buildStackLastNumToInfoMap } from '../buildStackLastNumToInfoMap'
import { TEST_LOGS_MAP_STACK_LAST_NUM_TO_INFO, TEST_LOGS_PARSED_LINES } from './testCases'

describe('buildStackLastNumToInfoMap', () => {
  test('应该正确构建出 map', () => {
    const result = buildStackLastNumToInfoMap(TEST_LOGS_PARSED_LINES)
    expect(result).toStrictEqual(TEST_LOGS_MAP_STACK_LAST_NUM_TO_INFO)
  })
})
