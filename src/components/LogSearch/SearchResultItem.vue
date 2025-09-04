<script lang="ts" setup>
import { HighlightItemType, type SearchResult } from '@/types/log'

const props = defineProps<{
  result: SearchResult
}>()

const emit = defineEmits<{
  (e: 'click', result: SearchResult): void
}>()

function handleClick() {
  emit('click', props.result)
}
</script>

<template>
  <div class="search-result-item" @click="handleClick">
    <div class="search-result-pathIncludeRoot">
      <span class="search-result-pathIncludeRoot-item">
        {{ result.pathIncludeRoot.at(-1)!.title || '<根>' }}
      </span>
    </div>
    <div class="search-result-content">
      <span class="search-result-index">#{{ result.log.index }}</span>
      <span
        v-for="(item, index) in result.highlightItems"
        :key="index"
        :class="{
          'search-result-text': item.type === HighlightItemType.Text,
          'search-result-highlight': item.type === HighlightItemType.Highlight,
        }"
      >
        {{ item.content }}
      </span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.search-result-item {
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
  background-color: #ffffff;

  &:hover {
    background-color: #f8fafc;
  }

  &:last-child {
    border-bottom: none;
  }
}

.search-result-pathIncludeRoot {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  font-weight: 500;

  .search-result-pathIncludeRoot-item {
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background-color: #f3f4f6;
    padding: 2px 8px;
    border-radius: 6px;
    color: #374151;
  }

  .search-result-pathIncludeRoot-separator {
    margin: 0 6px;
    flex-shrink: 0;
    color: #d1d5db;
    font-weight: 400;
  }
}

.search-result-content {
  font-size: 12px;

  .search-result-index {
    font-size: 10px;
    color: #6f737a;
    padding: 2px 4px;
    border-radius: 4px;
    background-color: #fcfcfc;
    border: 0.5px solid #e6e6e6;
    margin-right: 4px;
  }

  .search-result-text {
    color: #1f2937;
  }

  .search-result-highlight {
    color: #73b7c3;
    font-weight: 600;
  }
}
</style>
