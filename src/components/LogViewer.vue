<script lang="ts" setup>
import LogColumn from './LogColumn.vue'
import { LogType, type ContainerLogContent, type LogContent } from '../types/log'
import { computed, ref, watch, nextTick, useTemplateRef, type ComponentPublicInstance } from 'vue'

/**
 * 日志查看器组件
 * 并排展示多列日志，实现类似于 macOS Finder 的 column view 浏览方式
 * 每列展示一个层级的日志，点击某列中的容器日志时，右侧会显示其子日志
 */
const props = defineProps<{
  rootLog: ContainerLogContent
  activePath: ContainerLogContent[]
}>()

/**
 * 定义向上传递日志项点击事件的接口
 * 携带被点击的日志项及其所在列索引
 */
const emit = defineEmits<{
  (e: 'itemClick', item: ContainerLogContent, columnIndex: number): void
}>()

const refContainer = useTemplateRef('refContainer')
const refColumnInstances = ref<(InstanceType<typeof LogColumn> | null)[]>([])

function updateColumnInstance(el: InstanceType<typeof LogColumn> | null, index: number) {
  refColumnInstances.value[index] = el
}

const columns = computed(() => {
  return [props.rootLog, ...props.activePath]
})

/**
 * 处理日志项点击事件
 * 将点击信息和列索引传递给父组件进行处理
 */
function handleItemClick(item: ContainerLogContent, columnIndex: number): void {
  emit('itemClick', item, columnIndex)
}

async function scrollToSpecificColumnInternal(
  columnContainer: ContainerLogContent,
): Promise<InstanceType<typeof LogColumn> | null> {
  // 等待 DOM 更新
  await nextTick()
  // 等待更新的 DOM 被渲染
  await new Promise((resolve) => setTimeout(resolve, 0))

  const columnIndex = columns.value.findIndex((column) => column === columnContainer)
  if (columnIndex < 0) {
    return null
  }

  const targetColumnInst = refColumnInstances.value?.at(columnIndex)
  if (!targetColumnInst) {
    return null
  }

  targetColumnInst.$el?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest',
    inline: 'nearest',
  })

  return targetColumnInst
}

function scrollToSpecificColumn(columnContainer: ContainerLogContent): void {
  // 不暴露 Promise 和内部的 LogColumn 实例
  scrollToSpecificColumnInternal(columnContainer)
}

async function scrollToSpecificLog(
  columnContainer: ContainerLogContent,
  logObject: LogContent,
  params: { withHighlightAnimation: boolean },
) {
  const targetColumnInst = await scrollToSpecificColumnInternal(columnContainer)
  if (!targetColumnInst) {
    return
  }

  // 在该列中，纵向滚动到指定日志项
  targetColumnInst.scrollToLog(logObject, params.withHighlightAnimation)
}

defineExpose({
  scrollToSpecificColumn,
  scrollToSpecificLog,
})
</script>

<template>
  <div ref="refContainer" class="log-vw__container">
    <LogColumn
      v-for="(column, columnIndex) in columns"
      :key="`${column.uniqueId}-${columnIndex}`"
      :ref="(el) => updateColumnInstance(el as InstanceType<typeof LogColumn> | null, columnIndex)"
      :items="column.subLogs"
      :title="column.title"
      :active-item="activePath[columnIndex] ?? null"
      @item-click="(item) => handleItemClick(item, columnIndex)"
      class="log-vw__column"
    />
  </div>
</template>

<style lang="scss" scoped>
@use '../styles/constants.scss' as constants;

.log-vw__container {
  contain: strict;
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: stretch;
  overflow: scroll hidden;
  position: relative;
  $horizontal-padding: 16px;
  padding: 12px calc(100% - constants.$log-column-width - $horizontal-padding) 0 $horizontal-padding;
  gap: 12px;

  &::-webkit-scrollbar {
    display: none;
  }

  .log-vw__empty {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    color: #909399;
    font-size: 16px;
  }

  .log-vw__column {
    flex-shrink: 0;
  }
}
</style>
