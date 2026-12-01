import { NextResponse, connection } from "next/server";
import { pushReady, vapidPublicKey } from "@/lib/attendance/notify";

// 端末で通知を登録するときに使う公開鍵
export async function GET() {
  await connection();
  return NextResponse.json({ ready: pushReady, publicKey: vapidPublicKey });
}
