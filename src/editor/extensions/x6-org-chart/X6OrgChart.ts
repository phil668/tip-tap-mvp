import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import X6OrgChartView from './X6OrgChartNodeView.vue'

interface X6OrgChartData {
  id: string
  name: string
  title?: string
  avatar?: string
  department?: string
  children?: X6OrgChartData[]
}

interface X6OrgChartOptions {
  data?: X6OrgChartData
  layout?: 'LR' | 'RL' | 'TB' | 'BT'
  width?: string | number
  height?: string | number
}

export const X6OrgChart = Node.create<X6OrgChartOptions>({
  name: 'x6-org-chart',
  group: 'block',
  atom: true,

  addOptions() {
    return {
      HTMLAttributes: {
        class: 'x6-org-chart-wrapper',
      },
    } as X6OrgChartOptions
  },

  addAttributes() {
    return {
      data: {
        default: {},
      },
      layout: {
        default: 'TB',
      },
      width: {
        default: '100%',
      },
      height: {
        default: '600px',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="x6-org-chart"]',
        getAttrs: (element) => {
          if (typeof element === 'string') return {}

          const dataAttr = element.getAttribute('data-org-chart-data')
          const layoutAttr = element.getAttribute('data-org-chart-layout')
          const widthAttr = element.getAttribute('data-org-chart-width')
          const heightAttr = element.getAttribute('data-org-chart-height')

          return {
            data: dataAttr ? JSON.parse(dataAttr) : undefined,
            layout: layoutAttr,
            width: widthAttr,
            height: heightAttr,
          }
        },
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const { data, layout, width, height, ...attrs } = HTMLAttributes

    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, attrs, {
        'data-type': 'x6-org-chart',
        'data-org-chart-data': JSON.stringify(data),
        'data-org-chart-layout': layout,
        'data-org-chart-width': width,
        'data-org-chart-height': height,
      }),
    ]
  },

  addNodeView() {
    return VueNodeViewRenderer(X6OrgChartView)
  },

  addCommands() {
    return {
      setX6OrgChart:
        (options: X6OrgChartOptions) =>
        ({ tr, dispatch }) => {
          const { selection } = tr
          const node = this.type.create(options)
          console.log('node', node)

          if (dispatch) {
            tr.replaceRangeWith(selection.from, selection.to, node)
          }

          return true
        },
    }
  },
})
