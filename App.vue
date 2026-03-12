<script>
export default {
  onLaunch: function() {
    console.log('App Launch')
    // 检查登录状态
    this.checkLoginStatus()
  },
  onShow: function() {
    console.log('App Show')
  },
  onHide: function() {
    console.log('App Hide')
  },
  methods: {
    checkLoginStatus() {
      const token = uni.getStorageSync('token')
      if (token) {
        // TODO: 验证 token 有效性
        this.globalData.isLogin = true
      }
    }
  },
  globalData: {
    isLogin: false,
    userInfo: null,
    baseUrl: 'https://api.example.com'
  }
}
</script>

<style lang="scss">
@import './uni.scss';
</style>
