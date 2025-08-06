import StarterKit from '@tiptap/starter-kit'
import { Extension } from '@tiptap/core'
import { Markdown } from 'tiptap-markdown'
import { ECharts } from './echarts/Echarts'
import { X6OrgChart } from './x6-org-chart/X6OrgChart'

export function getExtensions(): Extension[] {
  const exts = [StarterKit, Markdown, ECharts, X6OrgChart]
  return exts
}
