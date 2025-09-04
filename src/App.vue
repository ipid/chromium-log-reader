<script lang="ts" setup>
import { ref, computed, nextTick, useTemplateRef } from 'vue'
import { ElButton, ElDrawer, ElInput, ElMessage, ElPopover } from 'element-plus'
import LogViewer from './components/LogViewer.vue'
import LogSearch from './components/LogSearch/LogSearch.vue'
import { parseLogs } from './utils/logParser'
import type { LogContent, ContainerLogContent, SearchResult } from './types/log'
import { LogType } from './types/log'
import { Plus, Edit, Search } from '@element-plus/icons-vue'

const isDrawerVisible = ref(false)
const rawLog = ref('')

function makeRootLog(subLogs: LogContent[]): ContainerLogContent {
  return {
    type: LogType.Container,
    title: '',
    uniqueId: '',
    subLogs,
  }
}
const rootLog = ref<ContainerLogContent>(makeRootLog([]))

const activePath = ref<ContainerLogContent[]>([])
const logViewerRef = ref<InstanceType<typeof LogViewer>>()
const refSearchPopover = useTemplateRef('refSearchPopover')

const hasLog = computed(() => {
  return rootLog.value.subLogs.length > 0
})

const isSearchBtnVisible = computed(() => hasLog.value)

// 返回：解析是否成功
function doParseLog(logText: string): boolean {
  const parsedLogResult = parseLogs(logText)

  if (parsedLogResult.subLogs.length === 0) {
    ElMessage.warning('解析失败，请检查日志内容')
    return false
  }

  rootLog.value = parsedLogResult
  rawLog.value = ''
  activePath.value = []
  isDrawerVisible.value = false

  return true
}

async function handleReadLogFromClipboard() {
  try {
    const clipboardText = await navigator.clipboard.readText()
    const parseLogSucceed = doParseLog(clipboardText)
    if (parseLogSucceed) {
      ElMessage.success('已成功从剪贴板读取日志')
    }
  } catch (error) {
    ElMessage.error('读取剪贴板失败，请手动粘贴内容')
    console.error('读取剪贴板失败:', error)
  }
}

function handleParseLog() {
  doParseLog(rawLog.value)
}

function handleItemClick(item: ContainerLogContent, columnIndex: number) {
  activePath.value.splice(columnIndex)
  activePath.value.push(item)
  logViewerRef.value?.scrollToSpecificColumn(item)
}

async function handleSearchResultClick(result: SearchResult) {
  activePath.value = result.pathIncludeRoot.slice(1)
  logViewerRef.value?.scrollToSpecificLog(result.pathIncludeRoot.at(-1)!, result.log, { withHighlightAnimation: true })
  refSearchPopover.value?.hide()
}
</script>

<template>
  <div class="app__container">
    <header class="app__header">
      <h1 class="app__header-title">日志阅读器</h1>
      <div class="app__header-buttons">
        <ElPopover ref="refSearchPopover" v-if="isSearchBtnVisible" placement="bottom-end" :width="400" trigger="click">
          <template #reference>
            <ElButton :icon="Search" type="default"> 查找日志 </ElButton>
          </template>
          <LogSearch :root-log="rootLog" @search-result-click="handleSearchResultClick" />
        </ElPopover>
        <ElButton :icon="hasLog ? Edit : Plus" @click="isDrawerVisible = true">
          {{ hasLog ? '重新输入日志' : '输入日志' }}
        </ElButton>
      </div>
    </header>

    <main class="app__main">
      <LogViewer
        v-if="hasLog"
        ref="logViewerRef"
        :root-log="rootLog"
        :active-path="activePath"
        @item-click="handleItemClick"
      />
      <div v-else class="app__main-placeholder">
        <span>点击右上角按钮输入日志内容开始使用</span>
      </div>
    </main>

    <ElDrawer
      v-model="isDrawerVisible"
      header-class="app__drawer-header"
      modal-class="app__drawer-modal"
      title="输入日志内容"
      direction="btt"
      size="60%"
    >
      <div class="app__drawer-content">
        <ElInput
          v-model="rawLog"
          type="textarea"
          :rows="15"
          placeholder="请在此处粘贴日志内容"
          class="app__drawer-textarea"
        />
        <ElButton type="default" @click="handleReadLogFromClipboard">直接使用剪贴板内容</ElButton>
        <ElButton type="primary" @click="handleParseLog">开始解析</ElButton>
      </div>
    </ElDrawer>
  </div>
</template>

<style lang="scss" scoped>
.app__container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  background-color: #f7f7f7;
}

.app__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 60px;
  flex-shrink: 0;
  border-bottom: 1px solid #e0e0e0;
  background-color: #ffffff;

  .app__header-title {
    font-size: 20px;
    font-weight: 600;
  }

  .app__header-buttons {
    display: flex;
    gap: 12px;
    align-items: center;
  }
}

.app__main {
  flex-grow: 1;
  overflow: hidden;
  display: flex;

  .app__main-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #909399;
  }
}

:deep(.app__drawer-modal .el-splitter-panel) {
  overflow: hidden !important;
}

.app__drawer-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 16px;

  .app__drawer-textarea {
    resize: none;
    flex: 1 0 0;
    min-height: 0;

    display: flex;
    flex-direction: column;

    :deep(.el-textarea__inner) {
      flex-grow: 1;
      resize: none;
      contain: strict;
    }
  }
}
</style>
