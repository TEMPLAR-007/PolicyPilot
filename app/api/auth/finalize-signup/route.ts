import { createClientAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { userId, fullName, orgName } = await request.json();
    const supabase = createClientAdmin();

    // 1. Create Organization
    const { data: org, error: orgError } = await supabase
      .from("orgs")
      .insert({ name: orgName })
      .select()
      .single();

    if (orgError) throw orgError;

    // 2. Create Profile linked to Org as Admin
    const { error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        org_id: org.id,
        role: "admin",
        full_name: fullName,
      });

    if (profileError) throw profileError;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Finalize signup error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to finalize organization setup" },
      { status: 500 }
    );
  }
}
