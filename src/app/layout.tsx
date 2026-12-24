import type { Metadata } from "next";
import "./globals.css";
import "./studio.css";
export const metadata: Metadata = { title: "麦原创作工厂 · Maiyuan Creative Studio", description: "无需安装本地 AI 引擎的图片与视频创作工作台" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="zh-CN"><body>{children}</body></html>; }
