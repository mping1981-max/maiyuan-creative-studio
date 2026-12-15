Page({
  data: {
    prompt: "",
    styles: [{name:"梦幻插画",icon:"🌙"},{name:"写实摄影",icon:"📷"},{name:"水墨国风",icon:"🏔️"},{name:"赛博朋克",icon:"🌆"},{name:"油画质感",icon:"🎨"},{name:"3D艺术",icon:"💎"}],
    activeStyle: "梦幻插画",
    ratios: [{label:"正方形 1:1",value:"1:1"},{label:"竖版 3:4",value:"3:4"},{label:"横版 16:9",value:"16:9"}],
    activeRatio: "1:1",
    result: "",
    imageUrl: "",
    generating: false
  },
  onLoad() {
    const draft = wx.getStorageSync("draftPrompt");
    if (draft) { this.setData({prompt:draft}); wx.removeStorageSync("draftPrompt"); }
    const last = wx.getStorageSync("lastGeneratedImage");
    if (last) this.setData({imageUrl:last});
  },
  onPromptInput(e) { this.setData({prompt:e.detail.value,result:"",imageUrl:""}); },
  chooseStyle(e) { this.setData({activeStyle:e.currentTarget.dataset.name}); },
  chooseRatio(e) { this.setData({activeRatio:e.currentTarget.dataset.value}); },
  openDrawing() { wx.navigateTo({url:"/pages/drawing/drawing"}); },
  async generate() {
    const prompt = this.data.prompt.trim();
    if (!prompt) { wx.showToast({title:"请先描述你的创意",icon:"none"}); return; }
    if (this.data.generating) return;
    const brief = prompt + "；艺术风格：" + this.data.activeStyle + "；画面比例：" + this.data.activeRatio;
    this.setData({generating:true,result:brief,imageUrl:""});
    wx.setStorageSync("lastCreativeBrief",brief);
    wx.showLoading({title:"正在连接绘画引擎",mask:true});
    try {
      if (!wx.cloud || !wx.cloud.callFunction) throw new Error("请先配置并初始化微信云开发环境");
      const response = await wx.cloud.callFunction({name:"generateImage",data:{prompt,style:this.data.activeStyle,ratio:this.data.activeRatio}});
      const payload = response.result || {};
      if (!payload.ok || !payload.imageUrl) throw new Error(payload.message || "生成服务暂不可用");
      this.setData({imageUrl:payload.imageUrl});
      wx.setStorageSync("lastGeneratedImage",payload.imageUrl);
      const works=wx.getStorageSync("creativeWorks")||[];
      const now=new Date();
      works.unshift({id:String(Date.now()),imageUrl:payload.imageUrl,prompt,style:this.data.activeStyle,ratio:this.data.activeRatio,date:now.toLocaleString()});
      wx.setStorageSync("creativeWorks",works.slice(0,50));
      wx.showToast({title:"图片生成成功",icon:"success"});
    } catch (err) {
      this.setData({result:brief});
      wx.showModal({title:"暂时无法生成图片",content:(err && err.message) || "请检查云函数部署及绘画服务配置。创作描述已为你保留。",showCancel:false});
    } finally {
      wx.hideLoading();
      this.setData({generating:false});
    }
  },
  previewImage() { if (this.data.imageUrl) wx.previewImage({current:this.data.imageUrl,urls:[this.data.imageUrl]}); },
  saveImage() {
    if (!this.data.imageUrl) return;
    wx.getImageInfo({src:this.data.imageUrl,success:info=>wx.saveImageToPhotosAlbum({filePath:info.path,success:()=>wx.showToast({title:"已保存到相册",icon:"success"}),fail:()=>wx.showToast({title:"保存失败，请检查相册权限",icon:"none"})}),fail:()=>wx.showToast({title:"图片下载失败",icon:"none"})});
  },
  onShareAppMessage() { return {title:"我正在麦原创作工厂探索AI绘画灵感，一起来创作吧！",path:"/pages/home/home"}; }
});