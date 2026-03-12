<template>
  <view class="page">
    <!-- 搜索框 -->
    <view class="search-box">
      <view class="search-input-wrap">
        <text class="icon">🔍</text>
        <input 
          class="search-input" 
          v-model="keyword" 
          placeholder="搜索短剧名称"
          confirm-type="search"
          @confirm="doSearch"
        />
        <text v-if="keyword" class="clear" @click="keyword = ''">✕</text>
      </view>
      <text class="cancel" @click="goBack">取消</text>
    </view>

    <!-- 搜索历史 -->
    <view v-if="!keyword && history.length" class="history-section">
      <view class="section-header">
        <text class="title">搜索历史</text>
        <text class="clear-btn" @click="clearHistory">清空</text>
      </view>
      <view class="history-list">
        <text 
          v-for="(item, index) in history" 
          :key="index"
          class="history-item"
          @click="keyword = item; doSearch()"
        >
          {{ item }}
        </text>
      </view>
    </view>

    <!-- 热门搜索 -->
    <view v-if="!keyword" class="hot-section">
      <view class="section-header">
        <text class="title">热门搜索</text>
      </view>
      <view class="hot-list">
        <text 
          v-for="(item, index) in hotList" 
          :key="index"
          class="hot-item"
          @click="keyword = item; doSearch()"
        >
          {{ item }}
        </text>
      </view>
    </view>

    <!-- 搜索结果 -->
    <view v-if="keyword && resultList.length" class="result-section">
      <view class="drama-grid">
        <view 
          v-for="item in resultList" 
          :key="item.id"
          class="drama-card"
          @click="goDetail(item.id)"
        >
          <image class="cover" :src="item.cover_url" mode="aspectFill" />
          <view class="info">
            <text class="title ellipsis-2">{{ item.title }}</text>
            <view class="meta">
              <text class="episodes">{{ item.total_episodes }}集</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 无结果 -->
    <view v-if="keyword && !loading && !resultList.length" class="empty">
      <text class="empty-text">未找到相关短剧</text>
    </view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      keyword: '',
      history: [],
      hotList: ['甜宠','总裁','穿越','都市','复仇','虐恋'],
      resultList: [],
      loading: false
    }
  },
  onLoad() {
    this.history = uni.getStorageSync('search_history') || []
  },
  methods: {
    doSearch() {
      if (!this.keyword.trim()) return
      
      // 保存搜索历史
      const history = this.history.filter(h => h !== this.keyword)
      history.unshift(this.keyword)
      this.history = history.slice(0, 10)
      uni.setStorageSync('search_history', this.history)
      
      this.search()
    },
    async search() {
      this.loading = true
      try {
        const res = await api.searchDramas({ keyword: this.keyword })
        this.resultList = res.list || []
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    clearHistory() {
      uni.showModal({
        title: '提示',
        content: '确定清空搜索历史？',
        success: (res) => {
          if (res.confirm) {
            this.history = []
            uni.removeStorageSync('search_history')
          }
        }
      })
    },
    goDetail(id) {
      uni.navigateTo({ url: `/pages/drama/detail?id=${id}` })
    },
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f5f5;
}

.search-box {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #fff;
  
  .search-input-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    background: #f5f5f5;
    border-radius: 32rpx;
    padding: 12rpx 24rpx;
    
    .icon {
      font-size: 28rpx;
      margin-right: 12rpx;
    }
    
    .search-input {
      flex: 1;
      font-size: 28rpx;
    }
    
    .clear {
      color: #999;
      font-size: 24rpx;
      padding: 8rpx;
    }
  }
  
  .cancel {
    margin-left: 24rpx;
    color: #666;
    font-size: 28rpx;
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 24rpx 16rpx;
  
  .title {
    font-size: 28rpx;
    font-weight: 600;
    color: #333;
  }
  
  .clear-btn {
    font-size: 24rpx;
    color: #999;
  }
}

.history-list, .hot-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 24rpx;
  
  .history-item, .hot-item {
    padding: 12rpx 24rpx;
    margin: 0 16rpx 16rpx 0;
    background: #fff;
    border-radius: 32rpx;
    font-size: 26rpx;
    color: #666;
  }
}

.result-section {
  padding: 16rpx;
}

.drama-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.drama-card {
  width: 48%;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 16rpx;
  
  .cover {
    width: 100%;
    height: 360rpx;
  }
  
  .info {
    padding: 16rpx;
    
    .title {
      font-size: 28rpx;
      color: #333;
      line-height: 1.4;
      height: 80rpx;
    }
    
    .meta {
      margin-top: 12rpx;
      
      .episodes {
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.empty {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 200rpx 0;
  
  .empty-text {
    color: #999;
    font-size: 28rpx;
  }
}
</style>
