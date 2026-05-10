import { createClientAdmin } from "./supabase";
import { generateEmbedding } from "./embed";

export interface SearchResult {
  id: string;
  document_id: string;
  content: string;
  similarity: number;
  filename?: string;
}

/**
 * Performs a vector similarity search to find the most relevant chunks.
 */
export async function getRelevantContext(
  question: string,
  orgId: string,
  limit: number = 5
): Promise<SearchResult[]> {
  const supabase = createClientAdmin();
  
  // 1. Generate embedding for the question
  const queryEmbedding = await generateEmbedding(question);

  // 2. Call the RPC function we created in Supabase
  const { data: chunks, error } = await supabase.rpc("match_chunks", {
    query_embedding: queryEmbedding,
    match_threshold: 0.5, // Only relevant results
    match_count: limit,
    p_org_id: orgId,
  });

  if (error) {
    console.error("Vector search error:", error);
    throw error;
  }

  // 3. Fetch filenames for attribution (optional but recommended)
  const docIds = [...new Set(chunks.map((c: any) => c.document_id))];
  const { data: docs } = await supabase
    .from("documents")
    .select("id, filename")
    .in("id", docIds);

  return chunks.map((chunk: any) => ({
    ...chunk,
    filename: docs?.find(d => d.id === chunk.document_id)?.filename || "Unknown Document",
  }));
}

/**
 * Assembles the final prompt for GPT-4o-mini.
 */
export function buildPrompt(question: string, context: SearchResult[]) {
  const contextString = context
    .map((c, i) => `[Source ${i + 1}: ${c.filename}]\n${c.content}`)
    .join("\n\n---\n\n");

  return `
You are the "PolicyPilot AI," a specialized corporate assistant. 
Your ONLY knowledge source is the context provided below. 

STRICT RULES:
1. CLINICAL TONE: No conversational filler. Do not say "Hello," "I'm here to help," or "Thank you." 
2. DATA ONLY: Answer using ONLY the provided Context. Do not use internal knowledge.
3. ABSOLUTE BREVITY: Provide the answer directly. If the information is not in the context, state: "Information not found in company documents." (No further explanation).
4. CITATION: Cite the source filename in brackets at the end of relevant sentences.
5. NO SMALL TALK: If the query is social or unrelated to documents, state: "This tool is restricted to company document queries."

Context:
---
${contextString || "NO DOCUMENTS FOUND FOR THIS QUERY."}
---

Employee Question: ${question}

Answer:`;
}
