# 短剧平台 App

基于 UniApp 的短剧播放平台前端项目

## 项目结构

```
short-drama-app/
├── api/                    # API 接口
│   ├── index.js           # 接口列表
│   └── request.js         # 请求封装
├── pages/                 # 页面
│   ├── index/            # 首页
│   ├── search/           # 搜索页
│   ├── drama/            # 短剧详情
│   ├── player/           # 播放器
│   └── profile/          # 个人中心
│       ├── history.vue   # 观看历史
│       └── orders.vue    # 订单
├── static/               # 静态资源
│   └── icons/            # 图标
├── App.vue              # 入口组件
├── main.js              # 入口文件
├── pages.json           # 路由配置
├── uni.scss              # 全局样式
└── vite.config.js       # Vite 配置
```

## 运行

```bash
# 安装依赖
npm install

# H5 开发
npm run dev:h5

# App 开发
npm run dev:app

# 构建
npm run build:h5
npm run build:app
```

## 页面预览

| 页面 | 说明 |
|------|------|
| 首页 | 短剧列表、分类筛选 |
| 搜索 | 搜索历史、热门搜索 |
| 详情 | 选集、购买解锁 |
| 播放 | 横屏播放器、进度保存 |
| 个人 | 历史、订单、设置 |

## API 对接

修改 `api/request.js` 中的 `baseUrl` 为实际后端地址：
```js
const baseUrl = 'https://your-api-server.com'
```
