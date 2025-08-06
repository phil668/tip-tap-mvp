<template>
  <div
    class="flex items-center gap-x-4 py-2 px-4 border-b border-[#E5E7EB] sticky top-0 bg-white z-10"
  >
    <TooltipProvider v-for="item in toolbarKeys" :key="item.icon">
      <TooltipRoot>
        <TooltipTrigger
          class="w-6 h-6 flex items-center justify-center cursor-pointer hover:bg-[#F3F4F6] rounded-md"
        >
          <div :class="item.icon" @click="item.onClick" />
        </TooltipTrigger>
        <TooltipPortal>
          <TooltipContent
            class="data-[state=delayed-open]:data-[side=top]:animate-slideDownAndFade data-[state=delayed-open]:data-[side=right]:animate-slideLeftAndFade data-[state=delayed-open]:data-[side=left]:animate-slideRightAndFade data-[state=delayed-open]:data-[side=bottom]:animate-slideUpAndFade text-grass11 select-none rounded-md bg-white px-[15px] py-[10px] text-sm leading-none shadow-sm border will-change-[transform,opacity]"
            :side-offset="5"
          >
            {{ item.label }}
            <TooltipArrow class="fill-white stroke-gray-200" :width="12" :height="6" />
          </TooltipContent>
        </TooltipPortal>
      </TooltipRoot>
    </TooltipProvider>
  </div>
</template>

<script setup lang="ts">
import type { Editor } from '@tiptap/core'
import { defineProps } from 'vue'
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from 'reka-ui'

const props = defineProps<{
  editor: InstanceType<typeof Editor>
}>()

const toolbarKeys = [
  {
    icon: 'i-custom:undo',
    onClick: () => {
      props.editor.chain().focus().undo().run()
    },
    label: '撤销',
  },
  {
    icon: 'i-custom:redo',
    onClick: () => {
      props.editor.chain().focus().redo().run()
    },
    label: '回退',
  },
  {
    icon: 'i-custom:bold',
    onClick: () => {
      props.editor.chain().focus().toggleBold().run()
    },
    label: '加粗',
  },
  {
    icon: 'i-custom:italic',
    onClick: () => {
      props.editor.chain().focus().toggleItalic().run()
    },
    label: '斜体',
  },
  {
    icon: 'i-custom:underline',
    onClick: () => {
      props.editor.chain().focus().toggleUnderline().run()
    },
    label: '下划线',
  },
  {
    icon: 'i-custom:unsort',
    onClick: () => {
      props.editor.chain().focus().toggleBulletList().run()
    },
    label: '无序列表',
  },
  {
    icon: 'i-custom:sort',
    onClick: () => {
      props.editor.chain().focus().toggleOrderedList().run()
    },
    label: '有序列表',
  },
  {
    icon: 'i-custom:download',
    onClick: () => {
      // json
      // const json = props.editor.getJSON()
      // const a = document.createElement('a')
      // a.href = URL.createObjectURL(new Blob([JSON.stringify(json)]))
      // a.download = `${new Date().toLocaleDateString()}.json`
      // a.click()
      // markdown
      // @ts-expect-error markdown extension
      // const markdownOutput = props.editor.storage.markdown.getMarkdown()
      // const file = new File([markdownOutput], `${new Date().toLocaleDateString()}.md`, {
      //   type: 'text/markdown',
      // })
      // const a = document.createElement('a')
      // a.href = URL.createObjectURL(file)
      // a.download = `${new Date().toLocaleDateString()}.md`
      // a.click()
      // html
      const htmlOutput = props.editor.getHTML()
      const file = new File([htmlOutput], `${new Date().toLocaleDateString()}.html`, {
        type: 'text/html',
      })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file)
      a.download = `${new Date().toLocaleDateString()}.html`
      a.click()
    },
    label: '下载为HTML',
  },
  {
    icon: 'i-custom:import',
    onClick: async () => {
      try {
        // @ts-expect-error 文件系统API
        const [fileHandle] = await window.showOpenFilePicker({
          types: [
            {
              description: 'JSON Files',
              accept: {
                'application/json': ['.json', '.md', '.html'],
              },
            },
          ],
          multiple: false,
        })

        const file = await fileHandle.getFile()
        const content = await file.text()
        console.log('content', content)

        // json
        // const jsonData = JSON.parse(content)

        // if (jsonData.type === 'doc') {
        //   props.editor.commands.setContent(jsonData)
        // }

        // markdown
        // props.editor.commands.setContent(content)

        // html
        props.editor.commands.setContent(content)
      } catch (error) {
        console.error(error)
      }
    },
    label: '导入HTML',
  },
]
</script>
