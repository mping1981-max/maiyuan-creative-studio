Page({
  data:{works:[],isEmpty:true},
  onShow(){this.loadWorks();},
  loadWorks(){
    const works=wx.getStorageSync("creativeWorks")||[];
    this.setData({works,isEmpty:works.length===0});
  },
  goCreate(){wx.switchTab({url:"/pages/create/create"});},
  preview(e){
    const url=e.currentTarget.dataset.url;
    if(url) wx.previewImage({current:url,urls:[url]});
  },
  removeWork(e){
    const id=e.currentTarget.dataset.id;
    wx.showModal({title:"删除这件作品？",content:"删除后仅从本机作品记录中移除。",success:res=>{
      if(!res.confirm)return;
      const works=(wx.getStorageSync("creativeWorks")||[]).filter(item=>item.id!==id);
      wx.setStorageSync("creativeWorks",works);
      this.setData({works,isEmpty:works.length===0});
      wx.showToast({title:"已删除",icon:"success"});
    }});
  },
  clearWorks(){
    wx.showModal({title:"清空作品记录？",content:"这只会清除本机保存的作品列表。",success:res=>{
      if(!res.confirm)return;
      wx.removeStorageSync("creativeWorks");
      this.setData({works:[],isEmpty:true});
    }});
  },
  onShareAppMessage(){return {title:"看看我在麦原创作工厂的AI作品",path:"/pages/gallery/gallery"};}
});