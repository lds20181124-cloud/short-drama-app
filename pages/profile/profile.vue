<template>
  <view class="page">
    <!-- 用户信息 -->
    <view class="user-header">
      <image 
        class="avatar" 
        :src="userInfo.avatar || '/static/icons/default-avatar.png'" 
        mode="aspectFill"
      />
      <view v-if="isLogin" class="user-info">
        <text class="nickname">{{ userInfo.nickname || '用户' }}</text>
        <text class="user-id">ID: {{ userInfo.id }}</text>
      </view>
      <view v-else class="login-tip" @click="goLogin">
        <text>点击登录</text>
      </view>
    </view>

    <!-- 观看历史入口 -->
    <view class="card menu-card">
      <view class="menu-item" @click="goHistory">
        <text class="icon">📺</text>
        <text class="label">观看历史</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item" @click="goOrders">
        <text class="icon">📋</text>
        <text class="label">我的订单</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="card menu-card">
      <view class="menu-item">
        <text class="icon">❤️</text>
        <text class="label">我的收藏</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="icon">💳</text>
        <text class="label">我的优惠券</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="icon">👥</text>
        <text class="label">邀请好友</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 设置菜单 -->
    <view class="card menu-card">
      <view class="menu-item">
        <text class="icon">⚙️</text>
        <text class="label">设置</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="icon">📞</text>
        <text class="label">联系客服</text>
        <text class="arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="icon">ℹ️</text>
        <text class="label">关于我们</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view v-if="isLogin" class="logout-btn" @click="handleLogout">
      <text>退出登录</text>
    </view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      userInfo: {},
      isLogin: false
    }
  },
  onShow() {
    this.checkLogin()
  },
  methods: {
    checkLogin() {
      const token = uni.getStorageSync('token')
      if (token) {
        this.isLogin = true
        this.getUserInfo()
      } else {
        this.isLogin = false
        this.userInfo = {}
      }
    },
    async getUserInfo() {
      try {
        const res = await api.getUserInfo()
        this.userInfo = res
      } catch (e) {
        console.error(e)
      }
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/auth/login' })
    },
    goHistory() {
      if (!this.isLogin) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        return
      }
      uni.navigateTo({ url: '/pages/profile/history' })
    },
    goOrders() {
      if (!this.isLogin) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        return
      }
      uni.navigateTo({ url: '/pages/profile/orders' })
    },
    handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定退出登录？',
        success: (res) => {
          if (res.confirm) {
            uni.removeStorageSync('token')
            uni.removeStorageSync('userInfo')
            this.isLogin = false
            this.userInfo = {}
            uni.showToast({ title: '已退出', icon: 'none' })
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
  padding-bottom: 200rpx;
}

.user-header {
  display: flex;
  align-items: center;
  padding: 48rpx 32rpx;
  background: linear-gradient(135deg, #ff6b6b, #ff4757);
  
  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    border: 4rpx solid #fff;
  }
  
  .user-info {
    margin-left: 24rpx;
    
    .nickname {
      display: block;
      font-size: 36rpx;
      font-weight: 600;
      color: #fff;
    }
    
    .user-id {
      display: block;
      font-size: 24rpx;
      color: rgba(255,255,255,0.8);
      margin-top: 8rpx;
    }
  }
  
  .login-tip {
    margin-left: 24rpx;
    color: #fff;
    font-size: 32rpx;
  }
}

.menu-card {
  margin: 24rpx 16rpx;
  padding: 0;
  
  .menu-item {
    display: flex;
    align-items: center;
    padding: 32rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .icon {
      font-size: 40rpx;
      margin-right: 24rpx;
    }
    
    .label {
      flex: 1;
      font-size: 30rpx;
      color: #333;
    }
    
    .arrow {
      font-size: 36rpx;
      color: #ccc;
    }
  }
}

.logout-btn {
  margin: 48rpx 16rpx;
  padding: 28rpx 0;
  text-align: center;
  background: #fff;
  border-radius: 16rpx;
  color: #666;
  font-size: 30rpx;
}
</style>
