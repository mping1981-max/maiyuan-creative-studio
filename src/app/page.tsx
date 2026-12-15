 "use client";

import { useState } from "react";
import {
  Aperture, ArrowUpRight, Bell, ChevronDown, CircleHelp, Clapperboard,
  Clock3, Download, Film, FolderOpen, ImagePlus, Layers3, Search,
  Settings2, Sparkles, WandSparkles, Zap
} from "lucide-react";

type Mode = "image" | "video";

const samples = [
  { title: "未来城市 · 霓虹黎明", tag: "AI 图片", ratio: "16:9", style: "电影写实", art: "city" },
  { title: "流动的光之建筑", tag: "AI 视频", ratio: "9:16", style: "概念艺术", art: "light" },
  { title: "静谧山海 · 云端", tag: "AI 图片", ratio: "3:2", style: "东方美学", art: "mountain" },
];

export default function Home() {
  const [mode, setMode] = useState<Mode>("image");
  const [prompt, setPrompt] = useState("");
  const [ratio, setRatio] = useState("16:9");
  const [style, setStyle] = useState("电影写实");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  function generate() {
    if (!prompt.trim()) { setNotice("请先描述你想创作的画面。"); return; }
    setBusy(true);
    setNotice("演示模式：工作台交互正常，尚未连接真实 AI 生成服务。");
    window.setTimeout(() => setBusy(false), 900);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><Aperture size={21}/></span><span><b>麦原创作工厂</b><small>MAIYUAN STUDIO</small></span></a>
        <div className="workspace-switch"><div className="workspace-avatar">麦</div><span><b>个人工作空间</b><small>Free workspace</small></span><ChevronDown size={15}/></div>
        <div className="nav-label">创作空间</div>
        <nav>
          <a className="nav-item active"><Sparkles size={17}/> 创作工作台 <span className="nav-dot"/></a>
          <a className="nav-item"><ImagePlus size={17}/> 图片生成</a>
          <a className="nav-item"><Clapperboard size={17}/> 视频生成 <span className="soon">SOON</span></a>
          <a className="nav-item"><FolderOpen size={17}/> 我的作品</a>
        </nav>
        <div className="nav-label second">管理</div>
        <nav>
          <a className="nav-item"><Layers3 size={17}/> 素材库</a>
          <a className="nav-item"><Clock3 size={17}/> 创作历史</a>
          <a className="nav-item"><Settings2 size={17}/> 设置</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Zap size={16}/></div><b>释放完整创作力</b><p>升级工作空间，解锁更多创作额度。</p><button>了解会员方案 <ArrowUpRight size={14}/></button></div>
          <div className="profile"><div className="profile-avatar">M</div><span><b>创作者</b><small>Free plan</small></span><Settings2 size={16}/></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="breadcrumb">工作空间 <span>/</span> <b>创作工作台</b></div><div className="top-actions"><button className="icon-button" aria-label="搜索"><Search size={18}/></button><button className="icon-button" aria-label="通知"><Bell size={18}/></button><button className="help-button"><CircleHelp size={16}/> 帮助中心</button><div className="top-avatar">M</div></div></header>
        <div className="content">
          <section className="welcome-row"><div><div className="eyebrow"><span/> YOUR CREATIVE UNIVERSE</div><h1>让想象力，<em>即刻成形。</em></h1><p>从灵感到作品，用 AI 开启下一段创作旅程。</p></div><div className="welcome-badge"><Sparkles size={15}/> AI POWERED CREATION</div></section>

          <section className="studio-card">
            <div className="studio-heading"><div><span className="section-kicker">CREATE SOMETHING NEW</span><h2>开始一次全新创作</h2></div><span className="live-pill"><i/> STUDIO READY</span></div>
            <div className="mode-tabs"><button onClick={() => {setMode("image");setNotice("");}} className={mode==="image"?"selected":""}><ImagePlus size={17}/> 图片创作</button><button onClick={() => {setMode("video");setNotice("");}} className={mode==="video"?"selected":""}><Film size={17}/> 视频创作 <span className="beta">BETA</span></button></div>
            <div className="prompt-label">{mode==="image"?"描述你想生成的图片":"描述你想制作的视频"}</div>
            <div className="prompt-wrap"><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={mode==="image"?"例如：一座漂浮在云海之上的未来城市，日出时分，电影级光影，精细建筑细节……":"例如：镜头缓缓穿过未来城市的霓虹街道，雨后地面倒映着流动的灯光……"} /><div className="prompt-tools"><span><WandSparkles size={14}/> 灵感提示：描述主体、环境、光线与镜头</span><span>{prompt.length}/1000</span></div></div>
            <div className="settings-row"><label><span>画面比例</span><select value={ratio} onChange={e=>setRatio(e.target.value)}><option>16:9</option><option>1:1</option><option>9:16</option><option>4:3</option><option>3:2</option></select></label><label><span>创作风格</span><select value={style} onChange={e=>setStyle(e.target.value)}><option>电影写实</option><option>未来科技</option><option>东方美学</option><option>极简设计</option><option>梦幻插画</option></select></label><label><span>生成数量</span><select defaultValue="1 张"><option>1 张</option><option>2 张</option><option>4 张</option></select></label><button className="advanced"><Settings2 size={15}/> 高级设置</button></div>
            <div className="studio-footer"><span><span className="credit-dot"/> 本次预计消耗 <b>{mode==="image"?"1":"5"}</b> 创作点数</span><button className="generate-button" onClick={generate} disabled={busy}><Sparkles size={17}/>{busy?"准备中…":mode==="image"?"生成图片":"生成视频"} <ArrowUpRight size={16}/></button></div>
            {notice&&<div className="notice">{notice}</div>}
          </section>

          <section className="gallery-section"><div className="gallery-heading"><div><span className="section-kicker">GET INSPIRED</span><h2>灵感作品</h2><p>探索创作可能，让下一份灵感从这里开始。</p></div><button className="view-all">查看全部 <ArrowUpRight size={15}/></button></div>
            <div className="gallery-grid">{samples.map((item,i)=><article className="art-card" key={item.title}><div className={`artwork ${item.art}`}><div className="art-overlay"/><span className="art-tag">{item.tag}</span><button className="art-open" aria-label="打开作品"><ArrowUpRight size={16}/></button>{item.art==="city"&&<div className="city-sun"/>}{item.art==="light"&&<div className="light-orb"/>}{item.art==="mountain"&&<div className="mountain-shape"/>}</div><div className="art-info"><div><b>{item.title}</b><small>{item.style} · {item.ratio}</small></div><button className="download" aria-label="下载作品"><Download size={16}/></button></div></article>)}</div>
          </section>
          <footer><span>© 2026 MAIYUAN CREATIVE STUDIO</span><span>创意无界 · MAKE IT REAL</span></footer>
        </div>
      </section>
    </main>
  );
}
