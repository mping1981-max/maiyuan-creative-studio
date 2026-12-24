# 麦原创作工厂 AI · Maiyuan Creative Studio

Windows 本地 AI 图片与图片转视频工作台，使用 ComfyUI 作为生成引擎。

## 当前版本功能
- 中文深色创作工作台
- 检测本地 ComfyUI 是否在线
- 导入 ComfyUI 导出的 API 格式工作流 JSON
- 将提示词写入指定节点并提交到 ComfyUI
- 上传图片到 ComfyUI input 目录，供图片转视频工作流使用
- 显示 ComfyUI 任务编号

## 你的电脑建议配置方式
当前目标电脑为 Windows 10、Intel Core i9-9900K、32GB 内存、AMD Radeon R9 Fury（4GB HBM）。

R9 Fury 属于较老的 AMD 显卡架构，不在 ComfyUI 当前 Windows ROCm 支持架构清单内。请不要安装 NVIDIA CUDA/CU126 包，也不要把当前 Windows ROCm 包当作 R9 Fury 的可靠 GPU 加速方案。

第一阶段建议使用 ComfyUI CPU 模式先验证工作流程。i9-9900K 和 32GB 内存可以运行工作台与基础 CPU 推理，但图片生成会比较慢；本地图片转视频不建议作为第一阶段目标。

## 环境
- Windows 10
- Node.js 20 LTS（建议）
- ComfyUI 本地运行，默认地址 http://127.0.0.1:8188
- 图片/视频模型需要按所用工作流另行下载

## 启动网站
在项目目录打开终端：
```bash
npm install
npm run dev
```
浏览器打开 http://localhost:3000

## 安装并启动 ComfyUI（CPU 模式）
1. 打开 ComfyUI 官方安装说明：https://docs.comfy.org/installation/comfyui_portable_windows
2. 下载官方 Windows AMD Portable 包，并解压到本仓库项目根目录内（与 `启动ComfyUI-CPU.bat` 同级），文件夹命名为 `ComfyUI_windows_portable_amd`。
3. 确认文件夹内存在 `python_embeded\python.exe` 和 `ComfyUI\main.py`。
4. 双击本仓库根目录的 `启动ComfyUI-CPU.bat`。
5. 命令窗口显示 `http://127.0.0.1:8188` 后，浏览器打开该地址检查 ComfyUI。
6. 保持 ComfyUI 命令窗口运行，再打开麦原创作工厂网站。

官方文档说明 AMD Portable 包也可通过 `--cpu` 参数在 CPU 模式运行。CPU 推理速度较慢，建议先用较小的 Stable Diffusion 1.5 工作流和低分辨率测试。

## ComfyUI 地址
默认连接 `http://127.0.0.1:8188`。如需修改，复制 `.env.example` 为 `.env.local`，设置：
```env
COMFYUI_URL=http://127.0.0.1:8188
```
修改环境变量后重启 Next.js。

## 工作流使用
1. 在 ComfyUI 中搭建并测试图片生成工作流。
2. 使用 ComfyUI 的 **Save (API Format)** / API 格式导出 JSON。普通工作流 JSON 不一定能直接用于 API。
3. 在本软件导入该 JSON。
4. 填写提示词节点 ID 和字段名（常见字段为 `text`，以实际工作流为准）。
5. 图片转视频时，选择图片，并填写 Load Image 节点 ID 与图片字段名（常见字段为 `image`）。
6. 点击提交任务。当前版本显示任务编号；生成结果与运行日志仍可在 ComfyUI 页面查看。

## 注意
- 这是本地工作流控制台，不内置或自动下载模型。
- 不同 ComfyUI 工作流的节点结构不同，需要填写正确节点 ID/字段名。
- 当前版本尚未自动回传生成结果到工作台。
- 视频生成通常比图片生成更占显存；对这台电脑建议先使用远程 GPU 或云端视频引擎。
- 默认仅适用于本机服务，不建议直接暴露 ComfyUI 端口到公网。
