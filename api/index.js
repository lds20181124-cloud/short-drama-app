// api/index.js - 接口列表

import request from './request'

export default {
  // ========== 首页 ==========
  // 获取首页数据
  getHomeData: (params) => request.get('/api/v1/home', params),
  
  // 获取短剧列表
  getDramaList: (params) => request.get('/api/v1/dramas', params),
  
  // 获取分类
  getCategories: () => request.get('/api/v1/categories'),
  
  // ========== 搜索 ==========
  searchDramas: (params) => request.get('/api/v1/dramas/search', params),
  
  // ========== 短剧详情 ==========
  getDramaDetail: (id) => request.get(`/api/v1/dramas/${id}`),
  
  // 获取剧集列表
  getEpisodeList: (dramaId) => request.get(`/api/v1/dramas/${dramaId}/episodes`),
  
  // ========== 播放 ==========
  // 获取播放地址
  getPlayUrl: (episodeId) => request.get(`/api/v1/episodes/${episodeId}/play`),
  
  // 记录播放进度
  saveProgress: (data) => request.post('/api/v1/progress', data),
  
  // 获取播放进度
  getProgress: (dramaId) => request.get(`/api/v1/progress/${dramaId}`),
  
  // ========== 用户 ==========
  // 获取用户信息
  getUserInfo: () => request.get('/api/v1/user/profile'),
  
  // 获取观看历史
  getHistory: (params) => request.get('/api/v1/user/history', params),
  
  // 清除观看历史
  clearHistory: () => request.delete('/api/v1/user/history'),
  
  // ========== 订单 ==========
  // 获取订单列表
  getOrders: (params) => request.get('/api/v1/orders', params),
  
  // 创建订单
  createOrder: (data) => request.post('/api/v1/orders', data),
  
  // 支付订单
  payOrder: (orderId) => request.post(`/api/v1/orders/${orderId}/pay`),
  
  // ========== 登录 ==========
  login: (data) => request.post('/api/v1/auth/login', data),
  register: (data) => request.post('/api/v1/auth/register', data),
  wxLogin: (code) => request.post('/api/v1/auth/wx-login', { code })
}
