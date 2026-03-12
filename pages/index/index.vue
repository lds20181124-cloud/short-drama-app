<template>
  <view class="page">
    <!-- 搜索栏 -->
    <view class="search-bar" @click="goSearch">
      <text class="iconfont icon-search">🔍</text>
      <text class="placeholder">搜索短剧名称</text>
    </view>

    <!-- 分类标签 -->
    <scroll-view class="category-scroll" scroll-x>
      <view 
        v-for="item in categories" 
        :key="item.id"
        :class="['category-item', { active: currentCategory === item.id }]"
        @click="switchCategory(item.id)"
      >
        {{ item.name }}
      </view>
    </scroll-view>

    <!-- 短剧列表 -->
    <scroll-view 
      class="drama-list" 
      scroll-y 
      @scrolltolower="loadMore"
    >
      <view class="drama-grid">
        <view 
          v-for="item in dramaList" 
          :key="item.id"
          class="drama-card"
          @click="goDetail(item.id)"
        >
          <image 
            class="cover" 
            :src="item.cover_url" 
            mode="aspectFill"
            lazy-load
          />
          <view class="info">
            <text class="title ellipsis-2">{{ item.title }}</text>
            <view class="meta">
              <text class="episodes">{{ item.total_episodes }}集</text>
              <text v-if="item.is_paid" class="tag-paid">付费</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 加载更多 -->
      <view class="load-more">
        <text v-if="loading">加载中...</text>
        <text v-else-if="noMore">没有更多了</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      categories: [
        { id: 0, name: '推荐' },
        { id: 1, name: '甜宠' },
        { id: 2, name: '总裁' },
        { id: 3, name: '穿越' },
        { id: 4, name: '都市' },
        { id: 5, name: '复仇' },
        { id: 6, name: '悬疑' }
      ],
      currentCategory: 0,
      dramaList: [],
      page: 1,
      pageSize: 10,
      loading: false,
      noMore: false
    }
  },
  onLoad() {
    this.getCategories()
    this.getDramaList()
  },
  methods: {
    async getCategories() {
      try {
        const res = await api.getCategories()
        this.categories = [{ id: 0, name: '推荐' }, ...res]
      } catch (e) {
        // 使用默认分类
      }
    },
    async getDramaList(loadMore = false) {
      if (this.loading) return
      this.loading = true
      
      try {
        const params = {
          page: this.page,
          page_size: this.pageSize,
          category_id: this.currentCategory || undefined
        }
        const res = await api.getDramaList(params)
        
        if (loadMore) {
          this.dramaList = [...this.dramaList, ...res.list]
        } else {
          this.dramaList = res.list
        }
        
        this.noMore = res.list.length < this.pageSize
      } catch (e) {
        console.error(e)
      } finally {
        this.loading = false
      }
    },
    switchCategory(id) {
      this.currentCategory = id
      this.page = 1
      this.noMore = false
      this.getDramaList()
    },
    loadMore() {
      if (this.noMore) return
      this.page++
      this.getDramaList(true)
    },
    goSearch() {
      uni.navigateTo({ url: '/pages/search/search' })
    },
    goDetail(id) {
      uni.navigateTo({ url: `/pages/drama/detail?id=${id}` })
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f5f5;
}

// 搜索栏
.search-bar {
  display: flex;
  align-items: center;
  background: #fff;
  margin: 16rpx;
  padding: 16rpx 24rpx;
  border-radius: 40rpx;
  
  .iconfont {
    font-size: 32rpx;
    margin-right: 16rpx;
  }
  
  .placeholder {
    color: #999;
    font-size: 28rpx;
  }
}

// 分类
.category-scroll {
  white-space: nowrap;
  padding: 0 16rpx;
  margin-bottom: 16rpx;
  
  .category-item {
    display: inline-block;
    padding: 12rpx 32rpx;
    margin-right: 16rpx;
    font-size: 28rpx;
    color: #666;
    background: #fff;
    border-radius: 32rpx;
    
    &.active {
      color: #fff;
      background: #ff4757;
    }
  }
}

// 短剧列表
.drama-list {
  height: calc(100vh - 200rpx);
  padding: 0 16rpx;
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
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 12rpx;
      
      .episodes {
        font-size: 24rpx;
        color: #999;
      }
      
      .tag-paid {
        font-size: 20rpx;
        color: #ff4757;
        background: rgba(255, 71, 87, 0.1);
        padding: 4rpx 12rpx;
        border-radius: 8rpx;
      }
    }
  }
}

.load-more {
  text-align: center;
  padding: 24rpx;
  color: #999;
  font-size: 24rpx;
}
</style>
