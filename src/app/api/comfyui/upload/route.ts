import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const base = process.env.COMFYUI_URL || "http://127.0.0.1:8188";
  try {
    const incoming = await req.formData();
    const file = incoming.get("image");
    if (!(file instanceof File)) return NextResponse.json({ error: "没有收到图片文件" }, { status: 400 });
    const form = new FormData();
    form.append("image", file, file.name);
    form.append("type", "input");
    form.append("overwrite", "true");
    const response = await fetch(base + "/upload/image", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data.error || "ComfyUI 图片上传失败" }, { status: 400 });
    return NextResponse.json({ name: data.name, subfolder: data.subfolder, type: data.type });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "图片上传失败" }, { status: 500 });
  }
}