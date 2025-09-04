<script lang="ts" setup>
import { CopyDocument } from '@element-plus/icons-vue'
import { ElButton, ElMessage } from 'element-plus'
import { computed, nextTick, ref } from 'vue'
import { LogType, type ContainerLogContent, type LogContent, type SimpleLogContent } from '../types/log'
import LogItem from './LogItem.vue'
import { playHighlightAnimation } from '@/utils/playHighlightAnimation'

/**
 * 日志列组件
 * 展示一列相关的日志条目，每列代表一个层级的日志
 */
const props = defineProps<{
  items: readonly LogContent[]
  title: string | null
  activeItem: LogContent | null
}>()

/**
 * 定义向上传递日志项点击事件的接口
 */
const emit = defineEmits<{
  (e: 'itemClick', item: ContainerLogContent): void
}>()

const DOM_ATTRIBUTE_LOG_INDEX = 'data-log-index'
const refItemsContainer = ref<HTMLDivElement>()

/**
 * 随便某条有堆栈信息的日志，只要有一条就行
 */
const oneLogWithStackTrace = computed<SimpleLogContent | undefined>(() => {
  return props.items.find(
    (item): item is SimpleLogContent => item.type === LogType.Simple && item.stackTrace.trim() !== '',
  )
})

/**
 * 复制堆栈信息到剪贴板
 */
async function copyStackTrace() {
  const logItem = oneLogWithStackTrace.value
  if (!logItem) {
    return
  }

  try {
    await navigator.clipboard.writeText(logItem.stackTrace)
    ElMessage.success('已复制堆栈信息到剪贴板')
  } catch (err) {
    console.error('复制失败:', err)
    ElMessage.error('复制失败，请重试')
  }
}

/**
 * 处理单个日志项的点击事件
 * 将被点击的日志项信息向上传递给父组件
 */
function handleItemClick(item: LogContent): void {
  if (item.type === LogType.Container) {
    emit('itemClick', item)
  }
}

/**
 * 纵向滚动到指定日志
 */
async function scrollToLog(logObject: LogContent, withHighlightAnimation: boolean) {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))

  const logIndex = props.items.findIndex((item) => item === logObject)
  if (logIndex < 0) {
    return
  }
  const itemsContainerElem = refItemsContainer.value
  if (!itemsContainerElem) {
    return
  }

  // 查找对应的日志元素
  const targetElement = itemsContainerElem.querySelector(
    `[${DOM_ATTRIBUTE_LOG_INDEX}="${logIndex}"]`,
  ) as HTMLElement | null
  if (!targetElement) {
    return
  }

  const containerRect = itemsContainerElem.getBoundingClientRect()
  const targetElementRect = targetElement.getBoundingClientRect()

  // 将目标元素滚动到中间
  const scrollTopDiff = targetElementRect.top - containerRect.top
  const offsetToMakeTargetInMiddle = targetElementRect.height / 2 - containerRect.height / 2
  const targetScrollTop = itemsContainerElem.scrollTop + scrollTopDiff + offsetToMakeTargetInMiddle

  itemsContainerElem.scrollTo({
    top: targetScrollTop,
    behavior: 'smooth',
  })

  if (withHighlightAnimation) {
    playHighlightAnimation(targetElement)
  }
}

defineExpose({
  scrollToLog,
})
</script>

<template>
  <div class="log-col__container">
    <header v-if="title" class="log-col__header">
      <span class="log-col__header-title">{{ title }}</span>

      <span v-if="oneLogWithStackTrace" @click.stop="copyStackTrace" class="log-col__header-copy-stack-btn-container">
        <ElButton
          :icon="CopyDocument"
          size="small"
          text
          type="primary"
          class="log-col__header-copy-btn"
          title="复制堆栈信息"
        />

        <span>堆栈</span>
      </span>
    </header>
    <div v-if="items.length === 0" class="log-col__empty">没有日志数据</div>
    <div v-else ref="refItemsContainer" class="log-col__items">
      <LogItem
        v-for="(item, indexOfItemsArr) in items"
        :key="indexOfItemsArr"
        :item="item"
        :is-active="item === activeItem"
        :dom-attribute="[DOM_ATTRIBUTE_LOG_INDEX, `${indexOfItemsArr}`]"
        @click="handleItemClick(item)"
        class="log-col__item"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '../styles/constants.scss' as constants;

.log-col__container {
  contain: strict;
  width: constants.$log-column-width;
  border-right: 1px solid #e0e0e0;
  background-color: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.log-col__header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding: 6px 12px;
  border-bottom: 1px solid #e0e0e0;

  .log-col__header-title {
    flex: 1 0 0;
    min-width: 0;
    text-wrap: pretty;
    font-size: 14px;
    font-weight: 600;
    overflow-wrap: break-word;
    color: #303133;
  }
}

.log-col__empty {
  contain: strict;
  flex: 1 0 0;
  min-height: 0;

  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px;
  color: #909399;
  font-size: 14px;
}

.log-col__items {
  flex: 1 0 0;
  min-height: 0;
  contain: strict;
  padding: 8px 0 16px 10px;
  overflow: hidden scroll;
  scrollbar-color: white white;
  scrollbar-width: thin;

  &:hover {
    scrollbar-color: #c7c7c7 white;
  }
}

.log-col__item {
  &:last-child {
    margin-bottom: 0;
  }
}

.log-col__header-copy-stack-btn-container {
  padding: 4px;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  color: #409eff;
  opacity: 0.3;
  transition: opacity 0.2s ease;
  cursor: pointer;
  user-select: none;

  &:hover {
    opacity: 1;
  }

  .log-col__header-copy-btn {
    // 覆盖样式
    padding: 0 !important;
    height: 14px !important;
    flex: 0 0 auto;

    &:deep(.el-button__text-content) {
      display: none;
    }
  }
}
</style>
