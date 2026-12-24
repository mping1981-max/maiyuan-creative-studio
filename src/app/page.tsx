"use client";

import { useEffect, useState } from "react";
import { Aperture, ImagePlus, Film, FolderOpen, Settings2, Sparkles, Upload, Wifi, WifiOff, FileJson, LoaderCircle, Download, CheckCircle2, AlertCircle } from "lucide-react";

type Mode = "image" | "video";
type Workflow = Record<string, any>;

export default function Home() {
  const [mode,setMode]=useState<Mode>("image");
  const [prompt,setPrompt]=useState("");
  const [workflow,setWorkflow]=useState<Workflow|null>(null);
  const [workflowName,setWorkflowName]=useState("");
  const [promptNode,setPromptNode]=useState("");
  const [promptKey,setPromptKey]=useState("text");
  const [imageNode,setImageNode]=useState("");
  const [imageKey,setImageKey]=useState("image");
  const [imageName,setImageName]=useState("");
  const [status,setStatus]=useState<"checking"|"online"|"offline">("checking");
  const [message,setMessage]=useState("正在检查 ComfyUI…");
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState("");
  const [history,setHistory]=useState<string[]>([]);

  async function checkStatus(){
    setStatus("checking");
    try { const r=await fetch("/api/comfyui/status"); const d=await r.json(); setStatus(d.online?"online":"offline"); setMessage(d.online?"ComfyUI 已连接":"未连接 ComfyUI，请先安装并启动本地服务。"); }
    catch {setStatus("offline");setMessage("无法连接本地 ComfyUI。");}
  }
  useEffect(()=>{checkStatus();},[]);

  async function loadWorkflow(file?:File){
    if(!file)return;
    try {
      const data=JSON.parse(await file.text());
      if(!data || typeof data!=="object") throw new Error("JSON格式不正确");
      setWorkflow(data);setWorkflowName(file.name);setResult("");setMessage("工作流已导入。请填写对应节点编号。");
    } catch(e:any){setMessage("工作流读取失败："+e.message);}
  }

  async function uploadImage(file?:File){
    if(!file)return;
    const form=new FormData();form.append("image",file);
    setBusy(true);
    try {const r=await fetch("/api/comfyui/upload",{method:"POST",body:form});const d=await r.json();if(!r.ok)throw new Error(d.error||"上传失败");setImageName(d.name);setMessage("图片已上传到 ComfyUI："+d.name);}
    catch(e:any){setMessage(e.message);}
    finally{setBusy(false);}
  }

  async function generate(){
    if(!workflow){setMessage("请先导入从 ComfyUI 导出的 API 工作流 JSON。");return;}
    if(!prompt.trim()){setMessage("请先输入创作描述。");return;}
    setBusy(true);setResult("");
    try{
      const r=await fetch("/api/comfyui/queue",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({workflow,prompt,promptNode,promptKey,mode,imageNode,imageKey,imageName})});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"提交失败");
      setResult(d.prompt_id);setHistory(h=>[d.prompt_id,...h].slice(0,5));setMessage("任务已提交给 ComfyUI，任务编号："+d.prompt_id);
    }catch(e:any){setMessage(e.message);}
    finally{setBusy(false);}
  }

  return <main className="studio-app">
    <aside className="studio-sidebar">
      <div className="studio-brand"><span><Aperture size={23}/></span><div><b>麦原创作工厂</b><small>MAIYUAN AI STUDIO</small></div></div>
      <div className="side-caption">创作中心</div>
      <div className="side-link active"><Sparkles size={17}/>创作工作台</div>
      <div className="side-link"><ImagePlus size={17}/>AI 图片生成</div>
      <div className="side-link"><Film size={17}/>图片转视频</div>
      <div className="side-link"><FolderOpen size={17}/>本地作品</div>
      <div className="side-bottom"><div className="engine-card"><div className="engine-title"><span className={status==="online"?"online-dot":"offline-dot"}/><b>ComfyUI 引擎</b></div><p>{message}</p><button onClick={checkStatus}>重新检测连接</button></div><small>本地创作 · 数据保存在自己的电脑</small></div>
    </aside>
    <section className="studio-main">
      <header className="studio-top"><span>工作空间　/　<b>创作工作台</b></span><span className={"connection "+status}>{status==="online"?<Wifi size={15}/>:status==="offline"?<WifiOff size={15}/>:<LoaderCircle size={15} className="spin"/>}{status==="online"?"引擎已连接":status==="offline"?"引擎未连接":"检测中"}</span></header>
      <div className="studio-content">
        <div className="studio-welcome"><div><div className="eyebrow">YOUR IDEAS, POWERED BY AI</div><h1>让想象力，<em>即刻成形。</em></h1><p>连接本地 ComfyUI，开始你的 AI 图片与视频创作。</p></div><div className="local-tag">LOCAL AI · PRIVATE WORKSPACE</div></div>
        <section className="create-panel">
          <div className="panel-head"><div><small>CREATE</small><h2>开始创作</h2></div><span className="panel-status"><i/>工作台已就绪</span></div>
          <div className="mode-switch"><button className={mode==="image"?"chosen":""} onClick={()=>setMode("image")}><ImagePlus size={17}/>文字生成图片</button><button className={mode==="video"?"chosen":""} onClick={()=>setMode("video")}><Film size={17}/>图片生成视频</button></div>
          <label className="field-label">创作描述 / Prompt</label>
          <textarea className="prompt-input" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={mode==="image"?"描述你想生成的画面，例如：电影级写实风格的东方山水村落，晨雾、柔和阳光、精细细节……":"描述你希望图片如何运动，例如：镜头缓慢向前推进，树叶轻轻摆动，云雾流动，电影级自然运镜……"}/>
          {mode==="video"&&<div className="upload-row"><label className="upload-button"><Upload size={16}/>选择要转视频的图片<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files?.[0])}/></label><span>{imageName||"尚未选择图片"}</span></div>}
          <div className="workflow-box"><div className="workflow-heading"><div><FileJson size={17}/><b>ComfyUI 工作流</b></div><label className="workflow-import">导入 API 工作流 JSON<input type="file" accept=".json,application/json" onChange={e=>loadWorkflow(e.target.files?.[0])}/></label></div><div className="workflow-file">{workflow?<><CheckCircle2 size={16}/><span>{workflowName}</span></>:<><AlertCircle size={16}/><span>尚未导入工作流。请先在 ComfyUI 中导出 API 格式 JSON。</span></>}</div>
            <div className="node-grid"><label>提示词节点 ID<input value={promptNode} onChange={e=>setPromptNode(e.target.value)} placeholder="例如 6"/></label><label>提示词字段<input value={promptKey} onChange={e=>setPromptKey(e.target.value)} placeholder="text"/></label>{mode==="video"&&<><label>图片加载节点 ID<input value={imageNode} onChange={e=>setImageNode(e.target.value)} placeholder="例如 12"/></label><label>图片字段<input value={imageKey} onChange={e=>setImageKey(e.target.value)} placeholder="image"/></label></>}</div>
            <p className="workflow-hint">节点 ID 和字段名需与你导入的工作流一致。不同模型工作流的节点结构可能不同。</p>
          </div>
          <div className="create-footer"><span><Settings2 size={15}/>模型在本机运行，生成速度取决于显卡与模型</span><button className="run-button" disabled={busy} onClick={generate}>{busy?<LoaderCircle size={17} className="spin"/>:<Sparkles size={17}/>}提交生成任务</button></div>
          {message&&<div className="status-message">{message}</div>}
          {result&&<div className="result-box"><CheckCircle2 size={17}/>已提交任务 <code>{result}</code><span>请在 ComfyUI 查看生成进度与结果。</span></div>}
        </section>
        <section className="setup-note"><div><b>第一次使用？</b><p>先安装 ComfyUI，启动本地服务，再从 ComfyUI 的工作流菜单导出 API 格式 JSON，导入到这里即可提交任务。</p></div><a href="https://docs.comfy.org/installation" target="_blank" rel="noreferrer">查看官方安装文档 ↗</a></section>
        <section className="history-panel"><div><div><small>RECENT TASKS</small><h2>最近任务</h2></div></div>{history.length?history.map(id=><div className="history-row" key={id}><CheckCircle2 size={15}/>ComfyUI 任务 <code>{id}</code></div>):<p>提交生成任务后，任务编号会显示在这里。</p>}</section>
        <footer className="studio-footer">© 2026 MAIYUAN CREATIVE STUDIO <span>创意无界 · MAKE IT REAL</span></footer>
      </div>
    </section>
  </main>;
}
