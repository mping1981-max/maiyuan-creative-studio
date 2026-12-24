import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const base = process.env.COMFYUI_URL || "http://127.0.0.1:8188";
  try {
    const body = await req.json();
    const graph = structuredClone(body.workflow || {});
    if (!Object.keys(graph).length) return NextResponse.json({ error: "工作流为空" }, { status: 400 });
    if (!body.promptNode) return NextResponse.json({ error: "请填写提示词节点 ID" }, { status: 400 });
    if (body.promptNode) {
      const node = graph[String(body.promptNode)];
      if (!node?.inputs) return NextResponse.json({ error: "找不到提示词节点，请检查节点 ID" }, { status: 400 });
      node.inputs[body.promptKey || "text"] = body.prompt;
    }
    if (body.mode === "video") {
      if (!body.imageName) return NextResponse.json({ error: "请先上传图片" }, { status: 400 });
      if (!body.imageNode) return NextResponse.json({ error: "请填写图片加载节点 ID" }, { status: 400 });
      const node = graph[String(body.imageNode)];
      if (!node?.inputs) return NextResponse.json({ error: "找不到图片加载节点，请检查节点 ID" }, { status: 400 });
      node.inputs[body.imageKey || "image"] = body.imageName;
    }
    const response = await fetch(base + "/prompt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: graph }) });
    const data = await response.json();
    if (!response.ok || data.error) return NextResponse.json({ error: data.error?.message || data.error || "ComfyUI 拒绝了任务", details: data }, { status: 400 });
    return NextResponse.json({ prompt_id: data.prompt_id, number: data.number });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "提交任务失败" }, { status: 500 });
  }
}