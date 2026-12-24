"use client";

import { useEffect, useState } from "react";
import { Aperture, ImagePlus, Film, FolderOpen, Sparkles, Copy, Upload, ExternalLink, Trash2, CheckCircle2, Info, Download, WandSparkles } from "lucide-react";

type Asset = { id: string; name: string; type: string; createdAt: number; blob: Blob };
const DB_NAME = "maiyuan-creative-studio";
const STORE = "assets";
function openAssetDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "id" }); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function saveAsset(file: File) {
  const db = await openAssetDb();
  const asset: Asset = { id: crypto.randomUUID(), name: file.name, type: file.type, createdAt: Date.now(), blob: file };
  await new Promise<void>((resolve, reject) => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(asset); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); });
  db.close();
}
async function readAssets(): Promise<Asset[]> {
  const db = await openAssetDb();
  const rows = await new Promise<Asset[]>((resolve, reject) => { const req = db.transaction(STORE, "readonly").objectStore(STORE).getAll(); req.onsuccess = () => resolve((req.result as Asset[]).sort((a,b) => b.createdAt-a.createdAt)); req.onerror = () => reject(req.error); });
  db.close(); return rows;
}
async function removeAsset(id: string) {
  const db = await openAssetDb();
  await new Promise<void>((resolve, reject) => { const tx = db.transaction(STORE, "readwrite"); tx.objectStore(STORE).delete(id); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); });
  db.close();
}
const imageProviders = [
  { name: "Bing Image Creator", detail: "微软免费图片生成入口，登录 Microsoft 账号使用", url: "https://www.bing.com/images/create/", tag: "优先推荐" },
  { name: "Adobe Firefly", detail: "提供免费账户与有限的每日生成额度", url: "https://firefly.adobe.com/", tag: "备选" },
];
const videoProviders = [
  { name: "Krea AI", detail: "支持图片转视频，免费账户有每日计算额度限制", url: "https://www.krea.ai/", tag: "优先推荐" },
  { name: "Adobe Firefly 视频", detail: "可将静态图片制作成短视频，免费生成次数有限", url: "https://firefly.adobe.com/", tag: "备选" },
  { name: "Google Flow", detail: "提供部分免费创作额度，具体功能以账号地区为准", url: "https://flow.google/", tag: "备选" },
];
export default function Home() {
  const [mode, setMode] = useState<"image" | "video" | "library">("image");
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [urls, setUrls] = useState<Record<string,string>>({});
  const [notice, setNotice] = useState("欢迎使用麦原创作工厂。选择创作类型，开始你的 AI 创作。");
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [accountId, setAccountId] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [showCloudSettings, setShowCloudSettings] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState("");
  const [videoDuration, setVideoDuration] = useState("5");
  const [videoRatio, setVideoRatio] = useState("16:9");
  const [motionStyle, setMotionStyle] = useState("镜头缓慢向前推进，主体自然运动，背景细节轻微变化，动作连贯真实，电影级镜头语言");
  useEffect(() => { setAccountId(sessionStorage.getItem("my_cf_account") || ""); setApiToken(sessionStorage.getItem("my_cf_token") || ""); }, []);
  useEffect(() => {
    readAssets().then(rows => { setAssets(rows); const next: Record<string,string> = {}; rows.forEach(row => { next[row.id] = URL.createObjectURL(row.blob); }); setUrls(next); }).catch(() => setNotice("无法读取本地作品库，请检查浏览器存储权限。"));
  }, []);
  useEffect(() => () => { if (imageUrl) URL.revokeObjectURL(imageUrl); }, [imageUrl]);
  function chooseImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setNotice("请选择 JPG、PNG 或 WebP 图片。"); return; }
    setImage(file); setImageUrl(URL.createObjectURL(file));
    setNotice("图片已选好。打开视频平台后，请在平台页面再次上传这张图片。");
  }
  function saveCloudSettings() {
    if (!accountId.trim() || !apiToken.trim()) { setNotice("请填写 Cloudflare Account ID 和 API Token。"); return; }
    sessionStorage.setItem("my_cf_account", accountId.trim());
    sessionStorage.setItem("my_cf_token", apiToken.trim());
    setNotice("云端图片服务配置已保存在当前浏览器会话中；关闭浏览器后需要重新填写。");
    setShowCloudSettings(false);
  }
  async function generateImage() {
    if (!prompt.trim()) { setNotice("请先填写图片描述。"); return; }
    if (!accountId.trim() || !apiToken.trim()) { setShowCloudSettings(true); setNotice("先配置 Cloudflare Workers AI 的 Account ID 和 API Token。"); return; }
    setGenerating(true); setGeneratedImage("");
    try {
      const response = await fetch("/api/generate-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: accountId.trim(), apiToken: apiToken.trim(), prompt: prompt.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "图片生成失败，请检查配置或额度。");
      setGeneratedImage(data.image);
      const blob = await (await fetch(data.image)).blob();
      const file = new File([blob], `maiyuan-${Date.now()}.jpg`, { type: "image/jpeg" });
      await saveAsset(file);
      const rows = await readAssets(); setAssets(rows);
      const next: Record<string,string> = {}; rows.forEach(row => { next[row.id] = URL.createObjectURL(row.blob); });
      setUrls(old => { Object.values(old).forEach(url => URL.revokeObjectURL(url)); return next; });
      setNotice("图片已生成，并自动保存到本地作品库。");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "生成失败，请稍后重试。");
    } finally { setGenerating(false); }
  }
  function addMotionPreset() {
    setPrompt(old => old.trim() ? old + "；" + motionStyle + `；时长约${videoDuration}秒，画幅${videoRatio}` : motionStyle + `；时长约${videoDuration}秒，画幅${videoRatio}`);
  }
  async function copyPrompt() {
    if (!prompt.trim()) { setNotice("请先填写创作描述。"); return; }
    try { await navigator.clipboard.writeText(prompt); setCopied(true); setNotice("提示词已复制。打开生成平台后，粘贴到提示词输入框即可。"); window.setTimeout(() => setCopied(false), 1800); }
    catch { setNotice("浏览器未允许复制，请手动选中并复制提示词。"); }
  }
  async function importAsset(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) { setNotice("目前只支持导入图片或视频文件。"); return; }
    setSaving(true);
    try {
      await saveAsset(file); const rows = await readAssets(); setAssets(rows);
      const next: Record<string,string> = {}; rows.forEach(row => { next[row.id] = URL.createObjectURL(row.blob); });
      setUrls(old => { Object.values(old).forEach(url => URL.revokeObjectURL(url)); return next; });
      setNotice("作品已保存到本机浏览器作品库，不会自动上传到服务器。"); setMode("library");
    } catch { setNotice("保存失败，可能是浏览器本地存储空间不足。"); }
    finally { setSaving(false); }
  }
  async function deleteAsset(id: string) {
    await removeAsset(id); const rows = await readAssets(); setAssets(rows);
    setUrls(old => { if (old[id]) URL.revokeObjectURL(old[id]); const next = {...old}; delete next[id]; return next; });
    setNotice("已从本机作品库删除。");
  }
  const providers = mode === "video" ? videoProviders : imageProviders;
  return <main className="studio-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Aperture size={22}/></span><div><b>麦原创作工厂</b><small>MAIYUAN AI STUDIO</small></div></div>
      <div className="nav-caption">创作中心</div>
      <button className={`nav-link ${mode === "image" ? "active" : ""}`} onClick={() => setMode("image")}><ImagePlus size={17}/>AI 图片生成</button>
      <button className={`nav-link ${mode === "video" ? "active" : ""}`} onClick={() => setMode("video")}><Film size={17}/>图片转视频</button>
      <button className={`nav-link ${mode === "library" ? "active" : ""}`} onClick={() => setMode("library")}><FolderOpen size={17}/>本地作品库</button>
      <div className="sidebar-bottom"><div className="local-card"><CheckCircle2 size={17}/><b>无需安装本地 AI 引擎</b><p>使用免费在线生成平台，电脑只负责编辑提示词和管理作品。</p></div><small>本地优先 · 自主选择服务平台</small></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><span>工作空间　/　<b>{mode === "image" ? "AI 图片生成" : mode === "video" ? "图片转视频" : "本地作品库"}</b></span><span className="free-label"><i/>免费额度优先</span></header>
      <div className="content">
        <div className="welcome"><div><div className="eyebrow">YOUR IDEAS, POWERED BY AI</div><h1>让想象力，<em>即刻成形。</em></h1><p>不安装 ComfyUI，不依赖本机显卡，使用在线 AI 服务开始创作。</p></div><div className="local-tag">NO LOCAL MODEL · NO GPU SETUP</div></div>
        {mode !== "library" ? <>
          <section className="create-card">
            <div className="card-heading"><div><small>CREATE STUDIO</small><h2>{mode === "image" ? "AI 图片创作" : "图片动态化"}</h2></div><span className="ready-pill"><i/>创作工作台</span></div>
            <div className="mode-tabs"><button className={mode === "image" ? "selected" : ""} onClick={() => setMode("image")}><ImagePlus size={16}/>文字生成图片</button><button className={mode === "video" ? "selected" : ""} onClick={() => setMode("video")}><Film size={16}/>图片生成视频</button></div>
            {mode === "video" && <div className="image-picker"><label className="upload-button"><Upload size={16}/>选择原始图片<input type="file" accept="image/*" onChange={e => chooseImage(e.target.files?.[0])}/></label>{image && <span className="selected-file">{image.name}</span>}{imageUrl && <img className="source-preview" src={imageUrl} alt="待转视频图片预览"/>}<p>这里只负责预览。打开 Krea 或 Firefly 后，还需要在对应网站上传这张图片。</p></div>}
            <label className="field-label">{mode === "image" ? "描述你想生成的画面" : "描述你希望图片如何运动"}</label>
            <textarea className="prompt-box" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder={mode === "image" ? "例如：电影级写实风格的东方山水村落，清晨薄雾，暖色阳光，层次丰富，精细细节，16:9……" : "例如：镜头缓慢向前推进，树叶轻轻摆动，云雾缓慢流动，光影自然变化，电影级运镜……"}/>
            <div className="prompt-actions"><span><WandSparkles size={14}/>建议使用具体的主体、环境、光线和镜头描述</span><button onClick={copyPrompt}><Copy size={14}/>{copied ? "已复制" : "复制提示词"}</button></div>
            {mode === "image" && <div className="image-generation">
              <div className="cloud-settings-head"><b>站内 AI 图片生成</b><button onClick={() => setShowCloudSettings(v => !v)}>{showCloudSettings ? "收起服务设置" : "配置免费云端服务"}</button></div>
              {showCloudSettings && <div className="cloud-settings">
                <p>使用 Cloudflare Workers AI 的 FLUX.1 schnell 模型。需要免费的 Cloudflare 账号及 Workers AI API Token。密钥只保存在当前浏览器会话，并通过本机服务端安全转发。</p>
                <label>Cloudflare Account ID<input value={accountId} onChange={e => setAccountId(e.target.value)} placeholder="粘贴 Account ID"/></label>
                <label>Workers AI API Token<input type="password" value={apiToken} onChange={e => setApiToken(e.target.value)} placeholder="粘贴 API Token"/></label>
                <div className="cloud-settings-actions"><a href="https://dash.cloudflare.com/" target="_blank" rel="noreferrer">打开 Cloudflare 控制台 <ExternalLink size={13}/></a><button onClick={saveCloudSettings}>保存本次会话配置</button></div>
              </div>}
              <button className="generate-button" onClick={generateImage} disabled={generating}>{generating ? "正在连接云端生成…" : "✨ 站内生成图片"}</button>
              {generatedImage && <div className="generated-result"><img src={generatedImage} alt="AI 生成结果"/><span>已自动保存到本地作品库</span></div>}
              <p className="quota-note">免费额度以 Cloudflare 账户实际显示为准；额度用尽时请求会失败，不会自动升级付费。</p>
            </div>}
            {mode === "video" && <div className="video-options">
              <label>视频时长<select value={videoDuration} onChange={e => setVideoDuration(e.target.value)}><option value="5">约 5 秒</option><option value="8">约 8 秒</option><option value="10">约 10 秒</option></select></label>
              <label>画面比例<select value={videoRatio} onChange={e => setVideoRatio(e.target.value)}><option>16:9</option><option>9:16</option><option>1:1</option></select></label>
              <label>运镜预设<select value={motionStyle} onChange={e => setMotionStyle(e.target.value)}><option value="镜头缓慢向前推进，主体自然运动，背景细节轻微变化，动作连贯真实，电影级镜头语言">电影推进</option><option value="镜头平稳向左横移，主体保持清晰，背景产生自然视差，动作柔和">平稳横移</option><option value="镜头缓慢环绕主体，保持主体比例与外观一致，光影自然变化">环绕主体</option><option value="固定镜头，人物和环境只有细微自然动作，避免画面抖动和形变">固定镜头微动</option></select></label>
              <button onClick={addMotionPreset}>应用运镜描述</button>
            </div>}
            <div className="notice"><Info size={15}/>{notice}</div>
          </section>
          <section className="providers-section"><div className="section-title"><div><small>FREE ONLINE TOOLS</small><h2>{mode === "image" ? "选择图片生成平台" : "选择图片转视频平台"}</h2></div><span>第三方平台 · 免费额度以官网为准</span></div>
            <div className="provider-grid">{providers.map((provider, index) => <article className="provider-card" key={provider.name}><div className="provider-top"><span className="provider-icon">{mode === "image" ? <ImagePlus size={19}/> : <Film size={19}/>}</span><span className={index === 0 ? "recommend" : "provider-tag"}>{provider.tag}</span></div><h3>{provider.name}</h3><p>{provider.detail}</p><a href={provider.url} target="_blank" rel="noreferrer">打开平台 <ExternalLink size={14}/></a></article>)}</div>
            <div className="howto"><b>使用方法</b><ol>{mode === "image" ? <><li>在“配置免费云端服务”中填写 Cloudflare Account ID 和 API Token。</li><li>输入画面描述，点击“站内生成图片”。</li><li>生成结果会自动保存到本地作品库，也可下载后备份。</li></> : <><li>选择图片并填写动态描述，设置时长、画幅和运镜预设。</li><li>点击“复制提示词”，打开 Krea 或 Adobe Firefly 等平台。</li><li>在第三方平台上传图片并生成视频，下载后导入本地作品库。</li></>}</ol></div>
          </section>
        </> : <section className="library-section"><div className="section-title"><div><small>MY CREATIONS</small><h2>本地作品库</h2><p>作品保存在当前浏览器的本机存储中。</p></div><label className="upload-button"><Upload size={16}/>{saving ? "正在保存…" : "导入图片 / 视频"}<input type="file" accept="image/*,video/*" disabled={saving} onChange={e => importAsset(e.target.files?.[0])}/></label></div>
          {assets.length ? <div className="asset-grid">{assets.map(asset => <article className="asset-card" key={asset.id}>{asset.type.startsWith("video/") ? <video src={urls[asset.id]} controls/> : <img src={urls[asset.id]} alt={asset.name}/>}<div className="asset-info"><div><b title={asset.name}>{asset.name}</b><small>{new Date(asset.createdAt).toLocaleString()}</small></div><a href={urls[asset.id]} download={asset.name} title="下载"><Download size={16}/></a><button onClick={() => deleteAsset(asset.id)} title="删除"><Trash2 size={16}/></button></div></article>)}</div> : <div className="empty-library"><FolderOpen size={34}/><b>作品库还是空的</b><p>从 AI 平台下载生成结果，再点击“导入图片 / 视频”保存到本机。</p><label className="upload-button"><Upload size={16}/>导入第一件作品<input type="file" accept="image/*,video/*" onChange={e => importAsset(e.target.files?.[0])}/></label></div>}
        </section>}
        <footer className="footer">© 2026 MAIYUAN CREATIVE STUDIO <span>创意无界 · MAKE IT REAL</span></footer>
      </div>
    </section>
  </main>;
}
