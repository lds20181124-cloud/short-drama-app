<template>
  <view class="page">
    <!-- 顶部封面 -->
    <view class="header-cover">
      <image class="cover" :src="detail.cover_url" mode="aspectFill" />
      <view class="cover-mask"></view>
      <view class="header-content">
        <image class="poster" :src="detail.cover_url" mode="aspectFill" />
        <view class="info">
          <text class="title">{{ detail.title }}</text>
          <view class="tags">
            <text class="tag">{{ detail.category_name }}</text>
            <text class="tag">{{ detail.total_episodes }}集</text>
          </view>
          <view class="meta">
            <text>{{ detail.views }}播放</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 简介 -->
    <view class="section intro-section">
      <text class="section-title">简介</text>
      <text :class="['intro', { expanded: introExpanded }]">{{ detail.intro }}</text>
      <text v-if="detail.intro && detail.intro.length > 80" class="expand-btn" @click="introExpanded = !introExpanded">
        {{ introExpanded ? '收起' : '展开' }}
      </text>
    </view>

    <!-- 选集列表 -->
    <view class="section episodes-section">
      <view class="section-header">
        <text class="section-title">选集</text>
        <text class="continue-btn" v-if="lastEpisodeNo" @click="playEpisode(lastEpisodeNo)">
          继续▶ {{ lastEpisodeNo }}
        </text>
      </view>
      <view class="episodes-list">
        <view 
          v-for="item in episodes" 
          :key="item.id"
          :class="['episode-item', { 
            active: currentEpisode === item.no,
            locked: !item.is_preview && !detail.is_unlocked 
          }]"
          @click="playEpisode(item.no)"
        >
          <text class="episode-no">第{{ item.no }}集</text>
          <text v-if="item.is_preview" class="tag-preview">试看</text>
          <text v-else-if="!detail.is_unlocked" class="tag-lock">🔒</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="bar-left">
        <view class="action-item" @click="toggleFavorite">
          <text>{{ isFavorite ? '❤️' : '🤍' }}</text>
          <text class="label">收藏</text>
        </view>
        <view class="action-item">
          <text>💬</text>
          <text class="label">评论</text>
        </view>
        <view class="action-item">
          <text>📤</text>
          <text class="label">分享</text>
        </view>
      </view>
      <view v-if="detail.is_paid && !detail.is_unlocked" class="bar-right">
        <view class="btn-unlock" @click="showPayModal">
          <text class="price">¥{{ detail.price }}</text>
          <text class="text">解锁全集</text>
        </view>
      </view>
      <view v-else class="bar-right">
        <view class="btn-play" @click="playEpisode(lastEpisodeNo || 1)">
          <text>▶️ 立即播放</text>
        </view>
      </view>
    </view>

    <!-- 支付弹窗 -->
    <view v-if="showPay" class="pay-modal" @click="showPay = false">
      <view class="pay-content" @click.stop>
        <text class="pay-title">解锁全集</text>
        <text class="pay-price">¥{{ detail.price }}</text>
        <view class="pay-methods">
          <view :class="['method-item', { active: payMethod === 'wechat' }]" @click="payMethod = 'wechat'">
            <text>💰 微信支付</text>
          </view>
          <view :class="['method-item', { active: payMethod === 'alipay' }]" @click="payMethod = 'alipay'">
            <text>💳 支付宝</text>
          </view>
        </view>
        <view class="btn-confirm-pay" @click="confirmPay">
          <text>确认支付</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      dramaId: null,
      detail: {},
      episodes: [],
      currentEpisode: 0,
      lastEpisodeNo: 0,
      introExpanded: false,
      isFavorite: false,
      showPay: false,
      payMethod: 'wechat'
    }
  },
  onLoad(options) {
    this.dramaId = options.id
    this.getDetail()
    this.getEpisodes()
  },
  methods: {
    async getDetail() {
      try {
        const res = await api.getDramaDetail(this.dramaId)
        this.detail = res
        this.lastEpisodeNo = res.last_episode_no || 0
        this.currentEpisode = res.last_episode_no || 1
      } catch (e) {
        console.error(e)
      }
    },
    async getEpisodes() {
      try {
        const res = await api.getEpisodeList(this.dramaId)
        this.episodes = res
      } catch (e) {
        console.error(e)
      }
    },
    playEpisode(episodeNo) {
      // 检查是否可播放
      const episode = this.episodes.find(e => e.no === episodeNo)
      if (episode && !episode.is_preview && this.detail.is_paid && !this.detail.is_unlocked) {
        uni.showToast({ title: '请先解锁全集', icon: 'none' })
        this.showPayModal()
        return
      }
      
      uni.navigateTo({
        url: `/pages/player/player?dramaId=${this.dramaId}&episodeNo=${episodeNo}`
      })
    },
    toggleFavorite() {
      this.isFavorite = !this.isFavorite
      uni.showToast({
        title: this.isFavorite ? '收藏成功' : '取消收藏',
        icon: 'none'
      })
    },
    showPayModal() {
      this.showPay = true
    },
    async confirmPay() {
      uni.showLoading({ title: '支付中...' })
      try {
        const res = await api.createOrder({
          drama_id: this.dramaId,
          pay_type: this.payMethod
        })
        // 模拟支付成功
        uni.showToast({ title: '支付成功', icon: 'success' })
        this.showPay = false
        this.detail.is_unlocked = true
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
  padding-bottom: 140rpx;
  background: #f5f5f5;
}

.header-cover {
  position: relative;
  height: 500rpx;
  
  .cover {
    width: 100%;
    height: 100%;
  }
  
  .cover-mask {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 200rpx;
    background: linear-gradient(transparent, rgba(0,0,0,0.6));
  }
  
  .header-content {
    position: absolute;
    bottom: 24rpx;
    left: 24rpx;
    right: 24rpx;
    display: flex;
    
    .poster {
      width: 200rpx;
      height: 280rpx;
      border-radius: 16rpx;
    }
    
    .info {
      flex: 1;
      margin-left: 24rpx;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      
      .title {
        font-size: 32rpx;
        font-weight: 600;
        color: #fff;
        margin-bottom: 12rpx;
      }
      
      .tags {
        display: flex;
        gap: 12rpx;
        margin-bottom: 12rpx;
        
        .tag {
          font-size: 22rpx;
          color: rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.2);
          padding: 4rpx 12rpx;
          border-radius: 8rpx;
        }
      }
      
      .meta {
        font-size: 24rpx;
        color: rgba(255,255,255,0.7);
      }
    }
  }
}

.section {
  background: #fff;
  margin-bottom: 16rpx;
  padding: 24rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.intro-section {
  .intro {
    font-size: 28rpx;
    color: #666;
    line-height: 1.6;
    
    &.expanded {
      display: block;
    }
  }
  
  .expand-btn {
    display: block;
    color: #ff4757;
    font-size: 26rpx;
    margin-top: 12rpx;
  }
}

.continue-btn {
  font-size: 24rpx;
  color: #ff4757;
}

.episodes-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .episode-item {
    width: 150rpx;
    padding: 16rpx 0;
    text-align: center;
    background: #f5f5f5;
    border-radius: 12rpx;
    font-size: 24rpx;
    color: #666;
    position: relative;
    
    &.active {
      background: #ff4757;
      color: #fff;
    }
    
    &.locked {
      opacity: 0.6;
    }
    
    .tag-preview {
      position: absolute;
      top: 4rpx;
      right: 4rpx;
      font-size: 18rpx;
      color: #ff4757;
    }
    
    .tag-lock {
      font-size: 18rpx;
    }
  }
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
  
  .bar-left {
    display: flex;
    gap: 32rpx;
    
    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      font-size: 24rpx;
      color: #666;
      
      .label {
        margin-top: 4rpx;
      }
    }
  }
  
  .bar-right {
    .btn-play, .btn-unlock {
      padding: 20rpx 48rpx;
      border-radius: 40rpx;
      font-size: 28rpx;
      color: #fff;
    }
    
    .btn-play {
      background: #ff4757;
    }
    
    .btn-unlock {
      background: linear-gradient(135deg, #ff6b6b, #ff4757);
      display: flex;
      align-items: center;
      
      .price {
        font-size: 32rpx;
        font-weight: 600;
        margin-right: 8rpx;
      }
    }
  }
}

.pay-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 100;
  
  .pay-content {
    width: 100%;
    background: #fff;
    border-radius: 32rpx 32rpx 0 0;
    padding: 48rpx 32rpx;
    padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
    
    .pay-title {
      display: block;
      text-align: center;
      font-size: 32rpx;
      font-weight: 600;
      margin-bottom: 24rpx;
    }
    
    .pay-price {
      display: block;
      text-align: center;
      font-size: 56rpx;
      font-weight: 700;
      color: #ff4757;
      margin-bottom: 48rpx;
    }
    
    .pay-methods {
      margin-bottom: 48rpx;
      
      .method-item {
        padding: 24rpx;
        border: 2rpx solid #eee;
        border-radius: 16rpx;
        margin-bottom: 16rpx;
        text-align: center;
        font-size: 28rpx;
        
        &.active {
          border-color: #ff4757;
          color: #ff4757;
        }
      }
    }
    
    .btn-confirm-pay {
      width: 100%;
      padding: 24rpx 0;
      background: #ff4757;
      color: #fff;
      text-align: center;
      border-radius: 48rpx;
      font-size: 32rpx;
    }
  }
}
</style>
