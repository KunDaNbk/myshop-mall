// 导入Vue框架
import Vue from 'vue'

// 导入ElementUI组件库
import ElementUI from 'element-ui';
// 导入ElementUI的样式
import 'element-ui/lib/theme-chalk/index.css';
// 导入App组件
import App from './App.vue'
// 导入路由
import router from './router'
// 导入axios
import axios from 'axios';

import VueQuillEditor from 'vue-quill-editor'
import 'quill/dist/quill.core.css'
import 'quill/dist/quill.snow.css'
import 'quill/dist/quill.bubble.css'

// 导入全局样式
import '@/assets/css/global.css'

// 关闭生产提示
Vue.config.productionTip = false

// 使用ElementUI组件库
Vue.use(ElementUI);

import TreeTable from 'vue-table-with-tree-grid'

Vue.component('tree-table', TreeTable)

Vue.use(VueQuillEditor)


// 设置axios的默认请求地址
axios.defaults.baseURL = 'http://localhost:8888/api/private/v1/'
// axios.defaults.baseURL = 'http://www.tangxiaoyang.vip:8888/api/v2/'

axios.interceptors.request.use(config => {
  // 为请求头添加token
  console.log(config);
  
  config.headers.Authorization = window.sessionStorage.getItem('token')
  return config
})

Vue.prototype.$http = axios; // 将axios挂载到Vue原型上，方便在组件中使用
// 创建Vue实例，并传入路由和渲染函数

Vue.filter('dateFormat', function (originVal) {
  const dt = new Date(originVal)

  const y = dt.getFullYear()
  const m = (dt.getMonth() + 1 + '').padStart(2, '0')
  const d = (dt.getDate() + '').padStart(2, '0')

  const hh = (dt.getHours() + '').padStart(2, '0')
  const mm = (dt.getMinutes() + '').padStart(2, '0')
  const ss = (dt.getSeconds() + '').padStart(2, '0')

  return `${y}-${m}-${d} ${hh}:${mm}:${ss}`
})

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')
