<template>
  <div v-if="editor" class="w-[776px] mx-auto mt-8">
    <editor-header v-if="editor" :editor="editor" />
    <editor-content v-if="editor" :editor="editor" class="mt-6 prose mx-auto" />
    <bubble-menu v-if="editor" :editor="editor">
      <div class="w-[624px] rounded-lg shadow-[0_2px_12px_0_rgba(0,0,0,0.20)] p-4 bg-white">
        <ai-conversation :editor="editor" />
      </div>
    </bubble-menu>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
import { BubbleMenu } from '@tiptap/vue-3/menus'
import { getExtensions } from '../extensions'
import EditorHeader from './editor-header.vue'
import AiConversation from './ai-conversation.vue'
import exampleMd from './example.md?raw'
import html from './2025_8_13.html?raw'

const editor = ref<Editor | null>(null)

function initEditor() {
  editor.value = new Editor({
    extensions: getExtensions(),
  })
  editor.value.commands.setECharts()
  // editor.value.commands.setX6OrgChart({
  //   data: {
  //     id: '1',
  //     name: '张三',
  //     title: 'CEO',
  //     department: '管理层',
  //     childrem: [],
  //   },
  //   width: '100%',
  //   height: '600px',
  // })
  // const end = editor.value.state.doc.content.size
  // editor.value.commands.setTextSelection(end)
  // editor.value.commands.insertContent('\n' + exampleMd)
  editor.value.commands.setContent(html)
}

onMounted(() => {
  initEditor()
})

onBeforeUnmount(() => {
  if (editor.value) {
    editor.value.destroy()
  }
})
</script>
