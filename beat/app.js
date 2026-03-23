// app.js
App({
	onLaunch() {
    // 展示本地存储能力
		// wx.setStorageSync('logs', logs)
		// 防止自动锁屏
    wx.setKeepScreenOn({
      keepScreenOn: true,
    })
  },
})
