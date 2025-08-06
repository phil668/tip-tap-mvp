<template>
  <node-view-wrapper class="x6-org-chart-node">
    <div class="x6-org-chart-container">
      <div
        ref="chartContainer"
        class="x6-org-chart-canvas"
        :style="{
          width: node.attrs.width,
          height: node.attrs.height,
        }"
      ></div>
    </div>
  </node-view-wrapper>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { NodeViewWrapper } from '@tiptap/vue-3'
import { Graph, Cell, Node, Dom } from '@antv/x6'
import dagre from 'dagre'
import insertCss from 'insert-css'
import type { NodeViewProps } from '@tiptap/core'

interface X6OrgChartData {
  id: string
  name: string
  title?: string
  avatar?: string
  department?: string
  children?: X6OrgChartData[]
}

const props = defineProps<NodeViewProps>()

const chartContainer = ref<HTMLElement>()
const graph = ref<Graph>()
const localLayout = ref('TB')

// 定义样式
insertCss(`
  .x6-cell {
    cursor: default;
  }
  .x6-node .btn {
    cursor: pointer;
  }
`)

// 自定义节点
Graph.registerNode(
  'org-node',
  {
    width: 260,
    height: 88,
    markup: [
      {
        tagName: 'rect',
        attrs: {
          class: 'card',
        },
      },
      {
        tagName: 'image',
        attrs: {
          class: 'image',
        },
      },
      {
        tagName: 'text',
        attrs: {
          class: 'rank',
        },
      },
      {
        tagName: 'text',
        attrs: {
          class: 'name',
        },
      },
      {
        tagName: 'g',
        attrs: {
          class: 'btn add',
        },
        children: [
          {
            tagName: 'circle',
            attrs: {
              class: 'add',
            },
          },
          {
            tagName: 'text',
            attrs: {
              class: 'add',
            },
          },
        ],
      },
      {
        tagName: 'g',
        attrs: {
          class: 'btn del',
        },
        children: [
          {
            tagName: 'circle',
            attrs: {
              class: 'del',
            },
          },
          {
            tagName: 'text',
            attrs: {
              class: 'del',
            },
          },
        ],
      },
    ],
    attrs: {
      '.card': {
        rx: 10,
        ry: 10,
        refWidth: '100%',
        refHeight: '100%',
        fill: '#5F95FF',
        stroke: '#5F95FF',
        strokeWidth: 1,
        pointerEvents: 'visiblePainted',
      },
      '.image': {
        x: 16,
        y: 16,
        width: 56,
        height: 56,
        opacity: 0.7,
      },
      '.rank': {
        refX: 0.95,
        refY: 0.5,
        fill: '#fff',
        fontFamily: 'Courier New',
        fontSize: 13,
        textAnchor: 'end',
        textVerticalAnchor: 'middle',
      },
      '.name': {
        refX: 0.95,
        refY: 0.7,
        fill: '#fff',
        fontFamily: 'Arial',
        fontSize: 14,
        fontWeight: '600',
        textAnchor: 'end',
      },
      '.btn.add': {
        refDx: -16,
        refY: 16,
        event: 'node:add',
      },
      '.btn.del': {
        refDx: -44,
        refY: 16,
        event: 'node:delete',
      },
      '.btn > circle': {
        r: 10,
        fill: 'transparent',
        stroke: '#fff',
        strokeWidth: 1,
      },
      '.btn.add > text': {
        fontSize: 20,
        fontWeight: 800,
        fill: '#fff',
        x: -5.5,
        y: 7,
        fontFamily: 'Times New Roman',
        text: '+',
      },
      '.btn.del > text': {
        fontSize: 28,
        fontWeight: 500,
        fill: '#fff',
        x: -4.5,
        y: 6,
        fontFamily: 'Times New Roman',
        text: '-',
      },
    },
  },
  true,
)

// 自定义边
Graph.registerEdge(
  'org-edge',
  {
    zIndex: -1,
    attrs: {
      line: {
        strokeWidth: 2,
        stroke: '#A2B1C3',
        sourceMarker: null,
        targetMarker: null,
      },
    },
  },
  true,
)

const male = 'https://gw.alipayobjects.com/mdn/rms_43231b/afts/img/A*kUy8SrEDp6YAAAAAAAAAAAAAARQnAQ'
const female =
  'https://gw.alipayobjects.com/mdn/rms_43231b/afts/img/A*f6hhT75YjkIAAAAAAAAAAAAAARQnAQ'

// 初始化图表
const initGraph = () => {
  if (!chartContainer.value) return

  graph.value = new Graph({
    container: chartContainer.value,
    panning: true,
    mousewheel: {
      enabled: true,
      modifiers: ['ctrl', 'meta'],
    },
  })

  // 监听自定义事件
  setup()

  // 渲染数据
  renderOrgChart()
}

// 监听自定义事件
function setup() {
  if (!graph.value) return

  graph.value.on('node:add', ({ e, node }) => {
    e.stopPropagation()
    const member = createNode('Employee', 'New Employee', Math.random() < 0.5 ? male : female)
    if (member) {
      graph.value!.addCell([member, createEdge(node.id, member.id)])
    }
    layout()
  })

  graph.value.on('node:delete', ({ e, node }) => {
    e.stopPropagation()
    graph.value!.removeCell(node)
    layout()
  })
}

// 自动布局
function layout() {
  if (!graph.value) return

  const nodes = graph.value.getNodes()
  const edges = graph.value.getEdges()
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: localLayout.value, nodesep: 16, ranksep: 16 })
  g.setDefaultEdgeLabel(() => ({}))

  const width = 260
  const height = 90
  nodes.forEach((node) => {
    g.setNode(node.id, { width, height })
  })

  edges.forEach((edge) => {
    const source = edge.getSource()
    const target = edge.getTarget()
    g.setEdge(source.cell, target.cell)
  })

  dagre.layout(g)

  g.nodes().forEach((id) => {
    const node = graph.value!.getCellById(id) as Node
    if (node) {
      const pos = g.node(id)
      node.position(pos.x, pos.y)
    }
  })

  edges.forEach((edge) => {
    const source = edge.getSourceNode()!
    const target = edge.getTargetNode()!
    const sourceBBox = source.getBBox()
    const targetBBox = target.getBBox()

    if (
      (localLayout.value === 'LR' || localLayout.value === 'RL') &&
      sourceBBox.y !== targetBBox.y
    ) {
      const gap =
        localLayout.value === 'LR'
          ? targetBBox.x - sourceBBox.x - sourceBBox.width
          : -sourceBBox.x + targetBBox.x + targetBBox.width
      const fix = localLayout.value === 'LR' ? sourceBBox.width : 0
      const x = sourceBBox.x + fix + gap / 2
      edge.setVertices([
        { x, y: sourceBBox.center.y },
        { x, y: targetBBox.center.y },
      ])
    } else if (
      (localLayout.value === 'TB' || localLayout.value === 'BT') &&
      sourceBBox.x !== targetBBox.x
    ) {
      const gap =
        localLayout.value === 'TB'
          ? targetBBox.y - sourceBBox.y - sourceBBox.height
          : -sourceBBox.y + targetBBox.y + targetBBox.height
      const fix = localLayout.value === 'TB' ? sourceBBox.height : 0
      const y = sourceBBox.y + fix + gap / 2
      edge.setVertices([
        { x: sourceBBox.center.x, y },
        { x: targetBBox.center.x, y },
      ])
    } else {
      edge.setVertices([])
    }
  })
}

function createNode(rank: string, name: string, image: string) {
  if (!graph.value) return null

  return graph.value.createNode({
    shape: 'org-node',
    attrs: {
      '.image': { xlinkHref: image },
      '.rank': {
        text: Dom.breakText(rank, { width: 160, height: 45 }),
      },
      '.name': {
        text: Dom.breakText(name, { width: 160, height: 45 }),
      },
    },
  })
}

function createEdge(sourceId: string, targetId: string) {
  if (!graph.value) return null

  return graph.value.createEdge({
    shape: 'org-edge',
    source: { cell: sourceId },
    target: { cell: targetId },
  })
}

// 渲染组织架构图
const renderOrgChart = () => {
  if (!graph.value) return

  // 清空现有内容
  graph.value.clearCells()

  // 从 props 获取数据
  const chartData = props.node.attrs.data as X6OrgChartData
  if (!chartData) {
    const defaultData: X6OrgChartData = {
      id: '1',
      name: 'Pierre Omidyar',
      title: 'Founder & Chairman',
      children: [
        {
          id: '2',
          name: 'Margaret C. Whitman',
          title: 'President & CEO',
          children: [
            { id: '3', name: 'Scott Thompson', title: 'President, PayPal' },
            { id: '4', name: 'Devin Wenig', title: 'President, Ebay Global Marketplaces' },
            { id: '5', name: 'Jeffrey S. Skoll', title: 'Senior Vice President Human Resources' },
            { id: '6', name: 'Steven P. Westly', title: 'Senior Vice President Controller' },
          ],
        },
      ],
    }
    renderFromData(defaultData)
    return
  }

  renderFromData(chartData)
}

// 从数据渲染图表
const renderFromData = (data: X6OrgChartData) => {
  if (!graph.value) return

  const nodes: Cell[] = []
  const edges: Cell[] = []

  // 递归处理数据结构
  const processNode = (nodeData: X6OrgChartData, parentId?: string) => {
    const node = createNode(
      nodeData.title || '',
      nodeData.name,
      nodeData.avatar || (Math.random() < 0.5 ? male : female),
    )

    if (node) {
      nodes.push(node)

      // 如果有父节点，创建边
      if (parentId && node) {
        const edge = createEdge(parentId, node.id)
        if (edge) edges.push(edge)
      }

      // 递归处理子节点
      if (nodeData.children && nodeData.children.length > 0) {
        nodeData.children.forEach((child) => {
          processNode(child, node.id)
        })
      }
    }
  }

  // 从根节点开始处理
  processNode(data)

  // 渲染到图表
  graph.value.resetCells([...nodes, ...edges])
  layout()
  graph.value.zoomTo(0.8)
  graph.value.centerContent()
}

// 监听属性变化
watch(
  () => props.node.attrs.data,
  () => {
    nextTick(() => {
      renderOrgChart()
    })
  },
  { deep: true },
)

onMounted(() => {
  nextTick(() => {
    initGraph()
  })
})

onUnmounted(() => {
  if (graph.value) {
    graph.value.dispose()
  }
})
</script>

<style scoped>
.x6-org-chart-node {
  border-radius: 8px;
  background: #fff;
  width: 653px;
}

.x6-org-chart-container {
  padding: 16px;
}

.x6-org-chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.x6-org-chart-header h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
  font-weight: 600;
}

.x6-org-chart-controls {
  display: flex;
  gap: 8px;
}

.edit-btn,
.export-btn {
  padding: 6px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #333;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.edit-btn:hover,
.export-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.x6-org-chart-canvas {
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  background: #fafafa;
  min-height: 400px;
}

.x6-org-chart-editor {
  margin-top: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 4px;
  border: 1px solid #f0f0f0;
}

.editor-section {
  margin-bottom: 16px;
}

.editor-section h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.form-group {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group label {
  font-size: 12px;
  color: #666;
  min-width: 80px;
}

.form-group select {
  padding: 4px 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 12px;
}

.form-group input[type='checkbox'] {
  margin-right: 4px;
}
</style>
