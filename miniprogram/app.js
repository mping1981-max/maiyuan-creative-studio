App({
  onLaunch() {
    if (wx.cloud) {
      // 在微信开发者工具中创建云环境后，可在此显式填写 env: '你的云环境ID'。
      wx.cloud.init({ traceUser: true });
    }
  },
  globalData: { brand: "麦原创作工厂", drafts: [] }
});