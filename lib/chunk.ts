/**
 * Splits text into chunks of a specified size with overlap.
 * This is crucial for RAG to ensure context is preserved across splits.
 */
export function chunkText(text: string, size: number = 800, overlap: number = 100): string[] {
  const chunks: string[] = [];
  
  // Basic character-based chunking for MVP
  // In production, you might want to split by paragraph or sentence
  let start = 0;
  while (start < text.length) {
    const end = start + size;
    const chunk = text.slice(start, end);
    chunks.push(chunk.trim());
    start += size - overlap;
  }
  
  return chunks;
}
