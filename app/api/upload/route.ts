import { NextRequest, NextResponse } from "next/server";
import pdf from "pdf-parse";
import { createClientAdmin } from "@/lib/supabase";
import { chunkText } from "@/lib/chunk";
import { generateBatchEmbeddings } from "@/lib/embed";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const orgId = formData.get("orgId") as string;
    const userId = formData.get("userId") as string;

    if (!file || !orgId) {
      return NextResponse.json({ error: "Missing file or orgId" }, { status: 400 });
    }

    // 1. Convert File to Buffer and Parse PDF
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const pdfData = await pdf(buffer);
    const rawText = pdfData.text;

    // 2. Chunk Text
    const chunks = chunkText(rawText);

    // 3. Generate Embeddings (Batch)
    const embeddings = await generateBatchEmbeddings(chunks);

    // 4. Store in Supabase
    const supabase = createClientAdmin();

    // Create Document Entry
    const { data: document, error: docError } = await supabase
      .from("documents")
      .insert({
        org_id: orgId,
        uploaded_by: userId,
        filename: file.name,
        status: "ready",
      })
      .select()
      .single();

    if (docError) throw docError;

    // Bulk Insert Chunks
    const chunksToInsert = chunks.map((content, i) => ({
      document_id: document.id,
      org_id: orgId,
      content,
      embedding: embeddings[i],
    }));

    const { error: chunkError } = await supabase
      .from("chunks")
      .insert(chunksToInsert);

    if (chunkError) throw chunkError;

    return NextResponse.json({
      success: true,
      documentId: document.id,
      chunkCount: chunks.length,
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process PDF" },
      { status: 500 }
    );
  }
}
