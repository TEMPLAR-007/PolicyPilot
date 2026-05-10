import OpenAI from "openai";

// OpenRouter for Embeddings
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

/**
 * Generates a vector embedding for a given text using a FREE model on OpenRouter.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await (openai as any).embeddings.create({
      model: "nvidia/llama-nemotron-embed-vl-1b-v2",
      input: text.replace(/\n/g, " "),
      encoding_format: "float", // Specifically required by NVIDIA models
    });

    if (!response.data || response.data.length === 0) {
      console.error("OpenRouter Full Response:", JSON.stringify(response, null, 2));
      throw new Error("OpenRouter returned no embedding data");
    }

    return response.data[0].embedding;
  } catch (err: any) {
    console.error("Error generating embedding:", err);
    throw err;
  }
}

/**
 * Generates embeddings for multiple chunks in a single request.
 */
export async function generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const response = await (openai as any).embeddings.create({
      model: "nvidia/llama-nemotron-embed-vl-1b-v2",
      input: texts.map(t => t.replace(/\n/g, " ")),
      encoding_format: "float", // Specifically required by NVIDIA models
    });

    return response.data.map((d: any) => d.embedding);
  } catch (err: any) {
    console.error("Error generating batch embeddings:", err);
    throw err;
  }
}
