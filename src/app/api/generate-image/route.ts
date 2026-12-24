import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const accountId = typeof body.accountId === "string" ? body.accountId.trim() : "";
    const apiToken = typeof body.apiToken === "string" ? body.apiToken.trim() : "";
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!/^[a-f0-9]{32}$/i.test(accountId)) {
      return NextResponse.json({ error: "Account ID 格式不正确，请检查 Cloudflare 控制台中的 32 位 Account ID。" }, { status: 400 });
    }
    if (!apiToken || apiToken.length < 20) {
      return NextResponse.json({ error: "API Token 为空或格式不正确，请重新检查。" }, { status: 400 });
    }
    if (!prompt || prompt.length > 2048) {
      return NextResponse.json({ error: "图片描述不能为空，且最多 2048 个字符。" }, { status: 400 });
    }

    const upstream = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, steps: 4 }),
        cache: "no-store",
      }
    );

    const result = await upstream.json().catch(() => null);
    if (!upstream.ok || !result?.success || !result?.result?.image) {
      const detail = Array.isArray(result?.errors) ? result.errors.map((item: { message?: string }) => item.message).filter(Boolean).join("；") : "";
      const message = upstream.status === 401 || upstream.status === 403
        ? "Cloudflare API Token 无效或缺少 Workers AI 权限。请确认 Token 有 Workers AI Read 和 Edit 权限。"
        : upstream.status === 429
          ? "云端服务请求过于频繁或免费额度暂时不可用，请稍后重试。"
          : detail || "Cloudflare 暂时无法生成图片，请检查账户状态、模型权限和免费额度。";
      return NextResponse.json({ error: message }, { status: upstream.status >= 400 ? upstream.status : 502 });
    }

    return NextResponse.json({ image: `data:image/jpeg;base64,${result.result.image}` });
  } catch {
    return NextResponse.json({ error: "请求处理失败。请确认网络正常，并重新尝试。" }, { status: 500 });
  }
}
