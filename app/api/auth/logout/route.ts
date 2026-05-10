import { createClientServer } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClientServer();
  await supabase.auth.signOut();

  const url = new URL(request.url);
  url.pathname = "/login";
  
  return NextResponse.redirect(url, { status: 302 });
}
