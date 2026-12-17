import service from '@/utils/request'
import { mockAdapter } from './adapter'
import { resetDB } from './db'

let enabled = false

export function enableDemoMock() {
  if (enabled) return
  service.defaults.adapter = mockAdapter
  enabled = true
  // 暴露给控制台，方便演示时一键重置数据：window.resetDemoData()
  window.resetDemoData = () => {
    resetDB()
    window.location.reload()
  }
}
