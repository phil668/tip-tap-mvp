<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import { NodeViewWrapper } from '@tiptap/vue-3'

const echartsRef = ref<HTMLDivElement>()

onMounted(() => {
  const chart = echarts.init(echartsRef.value)
  chart.setOption({
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        data: [150, 230, 224, 218, 135, 147, 260],
        type: 'line',
      },
    ],
  })
})
</script>

<template>
  <NodeViewWrapper as="div" class="echarts-node-view">
    <div ref="echartsRef" style="width: 600px; height: 400px"></div>
  </NodeViewWrapper>
</template>
