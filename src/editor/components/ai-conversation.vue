<template>
  <div class="w-full">
    <div class="w-full">
      <div class="flex items-center gap-3 border border-[#E5E7EB] rounded-lg px-4 py-2">
        <div class="flex-1 relative">
          <input
            v-model="userInput"
            @keyup.enter="sendMessage"
            placeholder="告诉 AI 如何撰写"
            class="w-full bg-white text-base text-gray-800 placeholder-gray-400"
            :disabled="isLoading"
            autofocus
          />
        </div>
        <div class="flex items-center gap-2">
          <PopoverRoot v-model:open="showSuggestion">
            <PopoverTrigger>
              <button class="text-base flex items-center gap-1">
                指示
                <i class="i-custom:arrow"></i>
              </button>
            </PopoverTrigger>
            <PopoverPortal>
              <PopoverContent
                side="bottom"
                :side-offset="5"
                class="rounded-lg py-2 w-[168px] bg-white shadow-[0_2px_12px_0_rgba(0,0,0,0.20)]"
              >
                <div class="flex flex-col divide-y divide-gray-200 py-2">
                  <div
                    v-for="suggestion in suggestions"
                    :key="suggestion.title"
                    class="flex items-center pl-4 gap-2 py-2 hover:bg-gray-100 cursor-pointer"
                    @click="sendMessage"
                  >
                    <i :class="suggestion.icon"></i>
                    <span>{{ suggestion.title }}</span>
                  </div>
                </div>
              </PopoverContent>
            </PopoverPortal>
          </PopoverRoot>

          <button
            @click="sendMessage"
            :disabled="!userInput.trim() || isLoading"
            class="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
            :class="[!userInput.trim() || isLoading ? 'bg-gray-200' : 'bg-gray-500']"
          >
            <i v-if="!isLoading" class="i-custom:up-arrow text-[8px]"></i>
            <span v-else class="animate-spin text-xs">⏳</span>
          </button>
        </div>
      </div>
    </div>

    <!--  loading和选择插入方式 -->
    <div
      v-if="showStatusPanel"
      class="absolute top-[calc(100%+8px)] left-0 w-[346px] px-6 py-2 bg-white shadow-[0_2px_12px_0_rgba(0,0,0,0.20)] rounded-lg p-4"
    >
      <div class="text-sm text-gray-500" v-if="isLoading">AI 正在思考...</div>
      <div class="flex items-center gap-2 divide-x divide-gray-200 text-sm" v-else>
        <div
          class="flex items-center justify-center cursor-pointer gap-1 flex-1"
          @click="insertBelow(aiContent)"
        >
          <i class="i-custom:arrow-down"></i>
          插入下方
        </div>
        <div
          class="flex items-center justify-center cursor-pointer gap-1 flex-1"
          @click="replaceText(aiContent)"
        >
          <i class="i-custom:swoosh"></i>
          取代文字
        </div>
        <div class="flex items-center justify-center cursor-pointer gap-1 flex-1" @click="close">
          <i class="i-custom:close"></i>
          離開
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Editor } from '@tiptap/vue-3'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'

interface Suggestion {
  icon: string
  title: string
  prompt: string
}

const props = defineProps<{
  editor: Editor
}>()

const userInput = ref('')
const isLoading = ref(false)
const selectedText = ref('')
const showSuggestion = ref(false)
const showStatusPanel = ref(false)
const aiContent = ref('')

const suggestions: Suggestion[] = [
  {
    icon: 'i-custom:swoosh',
    title: '回答此問題',
    prompt: '請回答以下問題：',
  },
  {
    icon: 'i-custom:magic',
    title: '生成寫作',
    prompt: '請為我生成一篇關於以下主題的文章：',
  },
  {
    icon: 'i-custom:shorten',
    title: '縮短文字',
    prompt: '請幫我縮短以下文字，保持核心意思不變：',
  },
  {
    icon: 'i-custom:large',
    title: '加長文字',
    prompt: '請幫我擴展以下文字，增加更多細節和內容：',
  },
]

async function sendMessage() {
  // 关闭suggestion的popover
  isLoading.value = true
  showSuggestion.value = false
  showStatusPanel.value = true

  try {
    const response = await fetch(`https://globalai.vip/v1/chat/completions`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${OPEN_AI_API_KEY}`,
        'Content-Type': 'application/json',
        Host: 'globalai.vip',
        Connection: 'keep-alive',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        messages: [
          {
            role: 'system',
            content:
              'You are an AI writing assistant that shortens existing text. ' +
              'Use Markdown formatting when appropriate.' +
              'Just give the answer without any other text.',
          },
          {
            role: 'user',
            content: `The existing text is: ${selectedText.value}`,
          },
        ],
      }),
      redirect: 'follow',
    })

    const result = await response.json()
    aiContent.value = result.choices[0].message.content
  } catch (error) {
    console.log('error', error)
  } finally {
    isLoading.value = false
  }
}

const updateSelectedText = () => {
  const selection = props.editor.state.selection
  if (selection.empty) {
    return ''
  }

  const { from, to } = selection
  selectedText.value = props.editor.state.doc.textBetween(from, to, ' ')
}

onMounted(() => {
  if (props.editor) {
    props.editor.on('selectionUpdate', updateSelectedText)
  }
})

function insertBelow(content: string) {
  const end = props.editor.state.doc.content.size
  props.editor.commands.setTextSelection(end)
  props.editor.commands.insertContent('\n' + content)
  close()
}

function replaceText(content: string) {
  const selection = props.editor.state.selection
  if (selection.empty) {
    return ''
  }

  const { from, to } = selection
  props.editor.commands.insertContentAt({ from, to }, content)
}

function close() {
  showStatusPanel.value = false
  userInput.value = ''
  isLoading.value = false
  showSuggestion.value = false
}
</script>
