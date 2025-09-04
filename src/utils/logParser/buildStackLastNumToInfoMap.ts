import type { InfoForEveryStackLastNum, ParsedSingleLogLine, StackLastNumToInfoMap } from './internalTypes'

/**
 * 建立标号到函数名的映射
 */
export function buildStackLastNumToInfoMap(parsedLines: ParsedSingleLogLine[]): StackLastNumToInfoMap {
  const stackLastNumToInfoMap = new Map<number, InfoForEveryStackLastNum>()

  for (const line of parsedLines) {
    const lastNum = line.stack.at(-1)
    if (!lastNum) {
      throw new Error('遇到了 stack 为空的日志')
    }

    const existingInfo = stackLastNumToInfoMap.get(lastNum)

    if (existingInfo && existingInfo.funcName !== line.funcName) {
      throw new Error(
        `单个日志 id 对应多个函数名: ${line.stack.at(-1)} 对应 ${existingInfo.funcName} 和 ${line.funcName}`,
      )
    }

    stackLastNumToInfoMap.set(lastNum, {
      funcName: line.funcName,
      // 实际上对于某个特定的 lastNum，会存入第一条 stackTrace 不为空的日志的 stackTrace
      stackTrace: existingInfo?.stackTrace || line.stackTrace,
    })
  }

  return stackLastNumToInfoMap
}
