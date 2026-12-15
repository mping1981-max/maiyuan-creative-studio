Page({
 data:{colors:[{value:"#151515"},{value:"#f04462"},{value:"#ff9f43"},{value:"#f6c945"},{value:"#28b985"},{value:"#3198ff"},{value:"#8b65e8"},{value:"#ffffff"}],sizes:[{label:"细",value:3},{label:"中",value:7},{label:"粗",value:14}],activeColor:"#151515",activeSize:7,eraser:false},
 onReady(){this.strokes=[];this.currentStroke=null;this.initCanvas()},
 initCanvas(){wx.createSelectorQuery().in(this).select("#paintCanvas").fields({node:true,size:true}).exec(res=>{if(!res||!res[0]||!res[0].node)return;const info=res[0];this.canvas=info.node;this.ctx=this.canvas.getContext("2d");const dpr=wx.getSystemInfoSync().pixelRatio||1;this.canvas.width=info.width*dpr;this.canvas.height=info.height*dpr;this.ctx.scale(dpr,dpr);this.canvasWidth=info.width;this.canvasHeight=info.height;this.redraw()})},
 pointFromTouch(t){const q=wx.createSelectorQuery().in(this);return {x:t.x,y:t.y}},
 touchStart(e){if(!this.ctx)return;const t=e.touches[0];const p=this.pointFromTouch(t);this.currentStroke={color:this.data.activeColor,width:this.data.activeSize,eraser:this.data.eraser,points:[p]};this.strokes.push(this.currentStroke);this.redraw()},
 touchMove(e){if(!this.currentStroke)return;const t=e.touches[0];this.currentStroke.points.push(this.pointFromTouch(t));this.redraw()},
 touchEnd(){this.currentStroke=null},
 redraw(){if(!this.ctx)return;const c=this.ctx;c.save();c.globalCompositeOperation="source-over";c.fillStyle="#ffffff";c.fillRect(0,0,this.canvasWidth,this.canvasHeight);this.strokes.forEach(s=>{if(!s.points.length)return;c.save();c.globalCompositeOperation=s.eraser?"destination-out":"source-over";c.strokeStyle=s.color;c.fillStyle=s.color;c.lineWidth=s.width;c.lineCap="round";c.lineJoin="round";if(s.points.length===1){c.beginPath();c.arc(s.points[0].x,s.points[0].y,s.width/2,0,Math.PI*2);c.fill()}else{c.beginPath();c.moveTo(s.points[0].x,s.points[0].y);for(let i=1;i<s.points.length;i++)c.lineTo(s.points[i].x,s.points[i].y);c.stroke()}c.restore()});c.restore()},
 chooseColor(e){this.setData({activeColor:e.currentTarget.dataset.color,eraser:false})},
 chooseSize(e){this.setData({activeSize:Number(e.currentTarget.dataset.size)})},
 useBrush(){this.setData({eraser:false})},
 useEraser(){this.setData({eraser:true})},
 undo(){if(!this.strokes||!this.strokes.length){wx.showToast({title:"没有可撤销的笔画",icon:"none"});return}this.strokes.pop();this.redraw()},
 clearCanvas(){wx.showModal({title:"清空画布",content:"确定清除当前所有笔画吗？",success:r=>{if(r.confirm){this.strokes=[];this.currentStroke=null;this.redraw()}}})},
 saveImage(){if(!this.canvas){wx.showToast({title:"画布正在准备，请稍候",icon:"none"});return}wx.canvasToTempFilePath({canvas:this.canvas,fileType:"png",quality:1,success:r=>{wx.saveImageToPhotosAlbum({filePath:r.tempFilePath,success:()=>wx.showToast({title:"已保存到相册",icon:"success"}),fail:err=>{if(String(err.errMsg||"").includes("auth deny")||String(err.errMsg||"").includes("authorize")){wx.showModal({title:"需要相册权限",content:"请在设置中允许麦原创作工厂保存图片到相册。",success:m=>{if(m.confirm)wx.openSetting()}})}else{wx.showToast({title:"保存失败，请重试",icon:"none"})}}})},fail:()=>wx.showToast({title:"图片导出失败",icon:"none"})})}
});