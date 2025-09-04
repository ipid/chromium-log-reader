<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { ElInput } from 'element-plus'
import { debounce, sum } from 'lodash-es'
import SearchResultItem from './SearchResultItem.vue'
import type { ContainerLogContent, SimpleLogContent, SearchResult } from '@/types/log'
import { LogType } from '@/types/log'
import { generateHighlightItems } from '@/utils/searchHighlight'

const props = defineProps<{
  rootLog: ContainerLogContent
}>()

const emit = defineEmits<{
  (e: 'searchResultClick', result: SearchResult): void
}>()

type MatchResult = Pick<SearchResult, 'log' | 'pathIncludeRoot'>

const SEARCH_RESULT_LIMIT = 10

const searchKeyword = ref('')
const searchResults = ref<SearchResult[]>([])

const displayedResults = computed(() => searchResults.value.slice(0, SEARCH_RESULT_LIMIT))

function walkLogTree(
  container: ContainerLogContent,
  currPathIncludeContainer: ContainerLogContent[],
  callback: (log: SimpleLogContent, pathIncludeRoot: ContainerLogContent[]) => void,
): void {
  for (const subLog of container.subLogs) {
    if (subLog.type === LogType.Simple) {
      callback(subLog, currPathIncludeContainer)
    } else if (subLog.type === LogType.Container) {
      walkLogTree(subLog, [...currPathIncludeContainer, subLog], callback)
    }
  }
}

function processSearchResults(logs: MatchResult[], keywords: string[]): SearchResult[] {
  const results: SearchResult[] = []

  for (const { log, pathIncludeRoot } of logs) {
    const highlightItems = generateHighlightItems(log.text, keywords)
    const processedLogText = processSearchContentOrKeyword(log.text)

    const matchScore = sum(keywords.map((k) => (processedLogText.includes(k) ? 1 : 0)))

    results.push({
      log,
      pathIncludeRoot,
      matchScore,
      highlightItems,
    })
  }

  results.sort((a, b) => {
    if (a.matchScore !== b.matchScore) {
      return b.matchScore - a.matchScore
    }
    return a.log.index - b.log.index
  })

  return results
}

function processSearchContentOrKeyword(content: string): string {
  return content.trim().toLowerCase()
}

function performSearch(keywords: string) {
  const keywordSplitList = keywords
    .split(/\s+/)
    .map((k) => processSearchContentOrKeyword(k))
    .filter((k) => k.length > 0)

  if (keywordSplitList.length === 0) {
    searchResults.value = []
    return
  }

  const matchedLogs: MatchResult[] = []

  walkLogTree(props.rootLog, [props.rootLog], (log, pathIncludeRoot) => {
    const processedLogText = processSearchContentOrKeyword(log.text)

    if (keywordSplitList.some((k) => processedLogText.includes(k))) {
      matchedLogs.push({ log, pathIncludeRoot })
    }
  })

  const results = processSearchResults(matchedLogs, keywordSplitList)

  results.sort((a, b) => {
    return b.matchScore - a.matchScore
  })

  searchResults.value = results
}

watch(searchKeyword, (newKeyword) => {
  performSearch(newKeyword)
})

function handleResultClick(result: SearchResult) {
  emit('searchResultClick', result)
}
</script>

<template>
  <div class="log-search">
    <ElInput v-model="searchKeyword" placeholder="输入关键词搜索日志..." class="log-search-input" clearable />

    <div class="log-search-results">
      <div v-if="searchKeyword && searchResults.length === 0" class="log-search-results-empty">暂无搜索结果</div>

      <SearchResultItem
        v-for="(result, index) in displayedResults"
        :key="index"
        :result="result"
        @click="handleResultClick"
      />
      <div v-if="searchResults.length > SEARCH_RESULT_LIMIT" class="log-search-results-more">
        还有 {{ searchResults.length - SEARCH_RESULT_LIMIT }} 条结果
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.log-search {
  width: 100%;
  max-width: 400px;

  .log-search-input {
    margin-bottom: 16px;
  }

  .log-search-results {
    height: 320px;
    overflow: hidden auto;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: #f9fafb;
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
      background: #d1d5db;
      border-radius: 3px;

      &:hover {
        background: #9ca3af;
      }
    }

    .log-search-results-empty {
      text-align: center;
      color: #6b7280;
      font-size: 15px;
      padding: 32px 20px;
      font-weight: 500;
    }

    .log-search-results-more {
      padding: 12px 16px;
      text-align: center;
      color: #6b7280;
      font-size: 12px;
      background-color: #f9fafb;
      border-top: 1px solid #f3f4f6;
      font-weight: 500;
      border-radius: 0 0 12px 12px;
    }
  }
}
</style>
