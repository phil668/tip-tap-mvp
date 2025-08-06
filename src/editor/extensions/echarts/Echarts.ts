import { Node } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import EChartsView from './EChartsNodeView.vue'

interface EChartsOptions {
  option: Record<string, any>
  theme?: string
  width?: string | number
  height?: string | number
}

export const ECharts = Node.create<EChartsOptions>({
  name: 'echarts',
  group: 'block',
  atom: true,

  addOptions() {
    return {
      ...this.parent?.(),
      HTMLAttributes: {
        class: 'echarts-wrapper',
      },
    }
  },

  addAttributes() {
    return {
      option: {
        default: null,
      },
      theme: {
        default: 'default',
      },
      width: {
        default: '100%',
      },
      height: {
        default: '400px',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="echarts"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', { ...this.options.HTMLAttributes, ...HTMLAttributes, 'data-type': 'echarts' }]
  },

  addNodeView() {
    return VueNodeViewRenderer(EChartsView)
  },

  addCommands() {
    return {
      setECharts:
        (options: {
          option: any
          theme?: string
          width?: string | number
          height?: string | number
        }) =>
        ({ tr, dispatch }) => {
          const { selection } = tr
          const node = this.type.create(options)

          if (dispatch) {
            tr.replaceRangeWith(selection.from, selection.to, node)
          }

          return true
        },
    }
  },
})
