import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import './styles/index.css'

// 演示版（GitHub Pages）：用浏览器内置 mock 代替后端，无需服务器
import { enableDemoMock } from './mock'
if (import.meta.env.MODE === 'demo') {
  enableDemoMock()
}

const app = createApp(App)

// 全局注册 Element Plus 图标组件（侧边菜单按名称动态渲染图标）
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
// Element Plus 使用中文语言包
app.use(ElementPlus, { locale: zhCn })

app.mount('#app')
