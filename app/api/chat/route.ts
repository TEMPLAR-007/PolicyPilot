import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { createClientServer } from "@/lib/supabase";
import { getRelevantContext, buildPrompt } from "@/lib/rag";

// Initialize OpenRouter Client
const openrouter = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "https://policypilot.ai", // Optional
    "X-Title": "PolicyPilot", // Optional
  }
});

export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json();
    const supabase = await createClientServer();

    // 1. Get User and Org
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase
      .from("profiles")
      .select("org_id")
      .eq("id", user?.id)
      .single();

    if (!profile?.org_id) throw new Error("Unauthorized");

    // 2. Retrieve relevant context (RAG)
    const context = await getRelevantContext(question, profile.org_id);

    // 3. Generate Answer with OpenRouter (Free Model)
    const prompt = buildPrompt(question, context);
    
    const response = await openrouter.chat.completions.create({
      model: "openrouter/free",
      messages: [
        { role: "system", content: "You are a professional company knowledge assistant." },
        { role: "user", content: prompt }
      ],
      temperature: 0,
    });

    const answer = response.choices[0].message.content;

    // 4. Save to history
    await supabase.from("messages").insert({
      user_id: user?.id,
      org_id: profile.org_id,
      role: "assistant",
      content: answer,
      sources: context.map(c => ({ filename: c.filename, excerpt: c.content.slice(0, 100) + "..." })),
    });

    return NextResponse.json({ 
      answer, 
      sources: context.map(c => ({ filename: c.filename })) 
    });

  } catch (err: any) {
    console.error("Chat error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate answer" },
      { status: 500 }
    );
  }
}
