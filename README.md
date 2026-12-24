# 麦原创作工厂 AI · Maiyuan Creative Studio

一个无需安装 ComfyUI、无需本地 AI 显卡的轻量创作工作台。第一版采用“本地提示词与作品管理 + 免费在线 AI 平台”的方式。

## 当前版本
- 中文深色创作工作台
- 站内 AI 图片生成：Cloudflare Workers AI + FLUX.1 schnell（用户自备免费账户和 API Token）\n- AI 图片生成备用入口：Bing Image Creator、Adobe Firefly
- 图片转视频平台入口：Krea、Adobe Firefly、Google Flow
- 提示词编辑与一键复制\n- 图片生成结果自动保存到浏览器作品库\n- 图片转视频工作流：原图预览、时长/比例/运镜预设、提示词生成；实际视频渲染仍由第三方平台完成
- 选择图片作为图片转视频素材（需要在第三方平台再次上传）
- 图片/视频导入本地作品库，使用浏览器 IndexedDB 保存在当前电脑的浏览器中
- 不需要 ComfyUI、Python、CUDA 或本地模型

## 启动网站
需要 Node.js 20 LTS 或兼容版本。在项目目录运行：
```bash
npm install
npm run dev
```
浏览器打开 http://localhost:3000。

## 使用方法
1. 进入“AI 图片生成”或“图片转视频”。
2. 编辑提示词并点击“复制提示词”。
3. 打开一个在线平台，登录其免费账号，粘贴提示词并生成。
4. 图片转视频时，需要在第三方平台页面上传原始图片。
5. 下载生成结果，进入“本地作品库”导入图片或视频。

## 免费额度说明
- 第三方平台的免费额度、登录要求、地区可用性、排队时间和水印政策可能变化，以平台官网为准。
- 本软件不承诺无限量免费生成，也不会自动扣费或自动订阅。
- 第一版不调用付费 API，不要求用户填写 API 密钥。
- 免费额度耗尽时，可以等待平台重置或选择其他平台。

## 本地作品隐私
导入的文件保存在当前浏览器的 IndexedDB 中，不会自动上传到麦原创作工厂服务器。清除浏览器网站数据可能导致本地作品记录被删除，请自行备份原始文件。

## 官方平台
- Bing Image Creator: https://www.bing.com/images/create/
- Adobe Firefly: https://firefly.adobe.com/
- Krea: https://www.krea.ai/
- Google Flow: https://flow.google/

## 版本边界
当前版本是创作入口与本地作品管理器。生成任务在第三方平台完成；本软件不会在后台自动控制这些网站，也不会自动抓取平台生成结果。后续若某个平台提供稳定、合规的免费 API，再考虑集成到软件内部。
