<template>
  <view class="page">
    <!-- 列表 -->
    <view v-if="historyList.length" class="history-list">
      <view 
        v-for="item in historyList" 
        :key="item.id"
        class="history-item"
        @click="goDetail(item.drama_id)"
      >
        <image class="cover" :src="item.cover_url" mode="aspectFill" />
        <view class="info">
          <text class="title ellipsis">{{ item.title }}</text>
          <text class="progress">看到第{{ item.episode_no }}集</text>
          <text class="time">{{ formatTime(item.updated_at) }}</text>
        </view>
        <view class="continue-btn">
          <text>继续</text>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty">
      <text class="empty-icon">📺</text>
      <text class="empty-text">暂无观看记录</text>
    </view>

    <!-- 清空按钮 -->
    <view v-if="historyList.length" class="clear-btn" @click="clearHistory">
      <text>清空观看历史</text>
    </view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      historyList: []
    }
  },
  onShow() {
    this.getHistory()
  },
  methods: {
    async getHistory() {
      try {
        const res = await api.getHistory()
        this.historyList = res.list || []
      } catch (e) {
        console.error(e)
      }
    },
    formatTime(timestamp) {
      const date = new Date(timestamp * 1000)
      const now = new Date()
      const diff = now - date
      
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
      if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
      if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'
      
      return `${date.getMonth()+1}-${date.getDate()}`
    },
    goDetail(dramaId) {
      uni.navigateTo({ url: `/pages/drama/detail?id=${dramaId}` })
    },
    clearHistory() {
      uni.showModal({
        title: '提示',
        content: '确定清空所有观看记录？',
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.clearHistory()
              this.historyList = []
              uni.showToast({ title: '已清空', icon: 'success' })
            } catch (e) {
              uni.showToast({ title: '清空失败', icon: 'none' })
            }
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f5f5;
}

.history-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: #fff;
  margin-bottom: 2rpx;
  
  .cover {
    width: 160rpx;
    height: 220rpx;
    border-radius: 12rpx;
  }
  
  .info {
    flex: 1;
    margin-left: 24rpx;
    
    .title {
      font-size: 30rpx;
      color: #333;
      font-weight: 500;
    }
    
    .progress {
      display: block;
      font-size: 26rpx;
      color: #ff4757;
      margin-top: 16rpx;
    }
    
    .time {
      display: block;
      font-size: 24rpx;
      color: #999;
      margin-top: 8rpx;
    }
  }
  
  .continue-btn {
    padding: 16rpx 32rpx;
    background: #ff4757;
    border-radius: 32rpx;
    color: #fff;
    font-size: 26rpx;
  }
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
  
  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 24rpx;
  }
  
  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}

.clear-btn {
  position: fixed;
  bottom: 48rpx;
  left: 50%;
  transform: translateX(-50%);
  padding: 20rpx 48rpx;
  background: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
  color: #666;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.1);
}
</style>
