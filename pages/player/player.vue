<template>
  <view class="player-page">
    <!-- 视频播放器 -->
    <video
      v-if="videoSrc"
      id="videoPlayer"
      class="video-player"
      :src="videoSrc"
      :poster="episodeCover"
      :initial-time="lastPosition"
      controls
      autoplay
      enable-danmu
      :danmu-list="danmuList"
      object-fit="contain"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
      @error="onError"
    ></video>

    <!-- 加载中 -->
    <view v-else class="loading">
      <text>加载中...</text>
    </view>

    <!-- 顶部栏 -->
    <view :class="['top-bar', { hidden: showControls }]">
      <view class="back-btn" @click="goBack">
        <text>⬅️</text>
      </view>
      <view class="title-wrap">
        <text class="drama-title">{{ dramaTitle }}</text>
        <text class="episode-title">第{{ currentEpisode }}集</text>
      </view>
      <view class="more-btn">
        <text>⋯</text>
      </view>
    </view>

    <!-- 底部栏 -->
    <view :class="['bottom-bar', { hidden: showControls }]">
      <view class="prev-btn" @click="playPrev">
        <text>⬅️ 上一集</text>
      </view>
      <view class="episode-list-btn" @click="showEpisodeList = !showEpisodeList">
        <text>📺 选集</text>
      </view>
      <view class="next-btn" @click="playNext">
        <text>下一集 ➡️</text>
      </view>
    </view>

    <!-- 选集列表 -->
    <view v-if="showEpisodeList" class="episode-panel">
      <view class="panel-header">
        <text class="panel-title">选集</text>
        <text class="close-btn" @click="showEpisodeList = false">✕</text>
      </view>
      <scroll-view class="panel-list" scroll-y>
        <view 
          v-for="item in episodes" 
          :key="item.id"
          :class="['panel-item', { active: currentEpisode === item.no }]"
          @click="switchEpisode(item.no)"
        >
          <text>第{{ item.no }}集</text>
          <text v-if="currentEpisode === item.no" class="playing">▶</text>
        </view>
      </scroll-view>
    </view>

    <!-- 自动播放下一集提示 -->
    <view v-if="showAutoPlayTip" class="auto-play-tip">
      <text>即将播放下一集...</text>
    </view>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      dramaId: null,
      currentEpisode: 1,
      videoSrc: '',
      episodeCover: '',
      dramaTitle: '',
      episodes: [],
      lastPosition: 0,
      showControls: false,
      showEpisodeList: false,
      showAutoPlayTip: false,
      danmuList: [],
      hideControlsTimer: null,
      saveProgressTimer: null
    }
  },
  onLoad(options) {
    this.dramaId = options.dramaId
    this.currentEpisode = parseInt(options.episodeNo) || 1
    this.getEpisodes()
    this.getPlayUrl()
    this.getProgress()
  },
  onUnload() {
    this.saveProgress()
    clearTimeout(this.hideControlsTimer)
    clearTimeout(this.saveProgressTimer)
  },
  methods: {
    async getEpisodes() {
      try {
        const res = await api.getEpisodeList(this.dramaId)
        this.episodes = res
        const currentEp = this.episodes.find(e => e.no === this.currentEpisode)
        if (currentEp) {
          this.episodeCover = currentEp.cover_url
        }
      } catch (e) {
        console.error(e)
      }
    },
    async getPlayUrl() {
      uni.showLoading({ title: '加载中...' })
      try {
        const res = await api.getPlayUrl(this.episodeId)
        this.videoSrc = res.url
        this.dramaTitle = res.drama_title
        
        // 获取弹幕
        this.getDanmu()
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      } finally {
        uni.hideLoading()
      }
    },
    async getProgress() {
      try {
        const res = await api.getProgress(this.dramaId)
        if (res && res.episode_no === this.currentEpisode) {
          this.lastPosition = res.position || 0
        }
      } catch (e) {
        // 忽略
      }
    },
    async getDanmu() {
      // 模拟弹幕数据
      this.danmuList = [
        { text: '太好看了！', color: '#ff4757', time: 5 },
        { text: '期待下一集', color: '#fff', time: 10 }
      ]
    },
    get episodeId() {
      const ep = this.episodes.find(e => e.no === this.currentEpisode)
      return ep ? ep.id : null
    },
    onTimeUpdate(e) {
      // 显示控制栏
      this.showControls = false
      clearTimeout(this.hideControlsTimer)
      this.hideControlsTimer = setTimeout(() => {
        this.showControls = true
      }, 3000)
      
      // 每10秒保存一次进度
      const currentTime = Math.floor(e.detail.currentTime)
      if (currentTime % 10 === 0 && currentTime > 0) {
        this.debounceSaveProgress(currentTime)
      }
    },
    debounceSaveProgress(time) {
      clearTimeout(this.saveProgressTimer)
      this.saveProgressTimer = setTimeout(() => {
        this.lastPosition = time
      }, 1000)
    },
    onEnded() {
      // 自动播放下一集
      if (this.currentEpisode < this.episodes.length) {
        this.showAutoPlayTip = true
        setTimeout(() => {
          this.playNext()
        }, 2000)
      } else {
        uni.showToast({ title: '已看完所有剧集', icon: 'none' })
      }
    },
    onError(e) {
      console.error('播放错误:', e)
      uni.showToast({ title: '播放出错', icon: 'none' })
    },
    async saveProgress() {
      try {
        await api.saveProgress({
          drama_id: this.dramaId,
          episode_no: this.currentEpisode,
          position: this.lastPosition
        })
      } catch (e) {
        console.error('保存进度失败:', e)
      }
    },
    switchEpisode(episodeNo) {
      if (episodeNo === this.currentEpisode) {
        this.showEpisodeList = false
        return
      }
      this.currentEpisode = episodeNo
      this.showEpisodeList = false
      this.getPlayUrl()
      this.getProgress()
    },
    playPrev() {
      if (this.currentEpisode > 1) {
        this.switchEpisode(this.currentEpisode - 1)
      } else {
        uni.showToast({ title: '已经是第一集', icon: 'none' })
      }
    },
    playNext() {
      if (this.currentEpisode < this.episodes.length) {
        this.switchEpisode(this.currentEpisode + 1)
      } else {
        uni.showToast({ title: '已经是最后一集', icon: 'none' })
      }
    },
    goBack() {
      this.saveProgress()
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.player-page {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #000;
}

.video-player {
  width: 100%;
  height: 100%;
}

.loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #fff;
  font-size: 28rpx;
}

.top-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 24rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
  background: linear-gradient(rgba(0,0,0,0.6), transparent);
  transition: opacity 0.3s;
  
  &.hidden {
    opacity: 0;
    pointer-events: none;
  }
  
  .back-btn, .more-btn {
    width: 80rpx;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 40rpx;
  }
  
  .title-wrap {
    flex: 1;
    text-align: center;
    
    .drama-title {
      display: block;
      font-size: 28rpx;
      color: #fff;
    }
    
    .episode-title {
      display: block;
      font-size: 24rpx;
      color: rgba(255,255,255,0.7);
      margin-top: 4rpx;
    }
  }
}

.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: linear-gradient(transparent, rgba(0,0,0,0.6));
  transition: opacity 0.3s;
  
  &.hidden {
    opacity: 0;
    pointer-events: none;
  }
  
  .prev-btn, .next-btn, .episode-list-btn {
    padding: 16rpx 24rpx;
    color: #fff;
    font-size: 26rpx;
    background: rgba(255,255,255,0.2);
    border-radius: 32rpx;
  }
}

.episode-panel {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  max-height: 60vh;
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
  
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 32rpx;
    border-bottom: 1rpx solid #eee;
    
    .panel-title {
      font-size: 32rpx;
      font-weight: 600;
    }
    
    .close-btn {
      font-size: 40rpx;
      color: #999;
      padding: 16rpx;
    }
  }
  
  .panel-list {
    height: 50vh;
    padding: 16rpx 32rpx;
    
    .panel-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 0;
      border-bottom: 1rpx solid #f5f5f5;
      font-size: 28rpx;
      color: #333;
      
      &.active {
        color: #ff4757;
        font-weight: 600;
      }
      
      .playing {
        color: #ff4757;
      }
    }
  }
}

.auto-play-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 24rpx 48rpx;
  background: rgba(0,0,0,0.7);
  border-radius: 16rpx;
  color: #fff;
  font-size: 28rpx;
}
</style>
