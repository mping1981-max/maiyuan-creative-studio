import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
  const base = process.env.COMFYUI_URL || "http://127.0.0.1:8188";
  try {
    const response = await fetch(base + "/system_stats", { cache: "no-store", signal: AbortSignal.timeout(2500) });
    if (!response.ok) throw new Error("ComfyUI returned " + response.status);
    const data = await response.json();
    return NextResponse.json({ online: true, system: data });
  } catch {
    return NextResponse.json({ online: false, url: base });
  }
}