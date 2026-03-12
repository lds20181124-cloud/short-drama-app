<template>
  <view class="page">
    <!-- 标签页 -->
    <view class="tabs">
      <view 
        :class="['tab', { active: currentTab === 0 }]"
        @click="currentTab = 0; getOrders()"
      >
        全部
      </view>
      <view 
        :class="['tab', { active: currentTab === 1 }]"
        @click="currentTab = 1; getOrders()"
      >
        已支付
      </view>
      <view 
        :class="['tab', { active: currentTab === 2 }]"
        @click="currentTab = 2; getOrders()"
      >
        待支付
      </view>
    </view>

    <!-- 订单列表 -->
    <view v-if="orderList.length" class="order-list">
      <view 
        v-for="item in orderList" 
        :key="item.id"
        class="order-item"
      >
        <view class="order-header">
          <text class="order-no">订单号: {{ item.order_no }}</text>
          <text :class="['status', { paid: item.status === 1 }]">
            {{ item.status === 0 ? '待支付' : '已支付' }}
          </text>
        </view>
        <view class="order-content">
          <image class="cover" :src="item.cover_url" mode="aspectFill" />
          <view class="info">
            <text class="title ellipsis">{{ item.title }}</text>
            <text class="price">¥{{ item.amount }}</text>
          </view>
        </view>
        <view class="order-footer">
          <text class="time">{{ formatTime(item.created_at) }}</text>
          <view v-if="item.status === 0" class="pay-btn" @click="payOrder(item)">
            <text>去支付</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty">
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无订单</text>
    </view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      currentTab: 0,
      orderList: []
    }
  },
  onShow() {
    this.getOrders()
  },
  methods: {
    async getOrders() {
      try {
        const params = {}
        if (this.currentTab === 1) params.status = 1
        if (this.currentTab === 2) params.status = 0
        
        const res = await api.getOrders(params)
        this.orderList = res.list || []
      } catch (e) {
        console.error(e)
      }
    },
    formatTime(timestamp) {
      const date = new Date(timestamp * 1000)
      return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
    },
    async payOrder(order) {
      uni.showLoading({ title: '支付中...' })
      try {
        await api.payOrder(order.id)
        uni.showToast({ title: '支付成功', icon: 'success' })
        this.getOrders()
      } catch (e) {
        uni.showToast({ title: '支付失败', icon: 'none' })
      } finally {
        uni.hideLoading()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f5f5;
}

.tabs {
  display: flex;
  background: #fff;
  
  .tab {
    flex: 1;
    padding: 28rpx 0;
    text-align: center;
    font-size: 28rpx;
    color: #666;
    position: relative;
    
    &.active {
      color: #ff4757;
      font-weight: 600;
      
      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 48rpx;
        height: 4rpx;
        background: #ff4757;
        border-radius: 2rpx;
      }
    }
  }
}

.order-item {
  background: #fff;
  margin: 16rpx;
  border-radius: 16rpx;
  overflow: hidden;
  
  .order-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20rpx 24rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    .order-no {
      font-size: 24rpx;
      color: #999;
    }
    
    .status {
      font-size: 26rpx;
      color: #ff9500;
      
      &.paid {
        color: #52c41a;
      }
    }
  }
  
  .order-content {
    display: flex;
    padding: 24rpx;
    
    .cover {
      width: 120rpx;
      height: 160rpx;
      border-radius: 8rpx;
    }
    
    .info {
      flex: 1;
      margin-left: 20rpx;
      display: flex;
      flex-direction: column;
      justify-content: center;
      
      .title {
        font-size: 28rpx;
        color: #333;
      }
      
      .price {
        font-size: 32rpx;
        color: #ff4757;
        font-weight: 600;
        margin-top: 16rpx;
      }
    }
  }
  
  .order-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16rpx 24rpx;
    border-top: 1rpx solid #f5f5f5;
    
    .time {
      font-size: 24rpx;
      color: #999;
    }
    
    .pay-btn {
      padding: 12rpx 32rpx;
      background: #ff4757;
      border-radius: 32rpx;
      color: #fff;
      font-size: 26rpx;
    }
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
</style>
