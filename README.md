# PolicyPilot

**PolicyPilot** is a premium, enterprise-grade Retrieval-Augmented Generation (RAG) platform designed for organizational document intelligence. It transforms flat PDF policies and company handbooks into an interactive, high-performance knowledge base with strict factual grounding and executive-level security.

## 🚀 Key Features

- **Document Intelligence (RAG)**: Leverages a high-dimensional vector search pipeline to retrieve contextually relevant policy data.
- **Executive Admin Dashboard**: Real-time analytics on document processing status and system-wide query metrics.
- **Clinical Persona**: An AI assistant tuned for professional, document-backed accuracy with zero conversational filler.
- **Multi-Tenant Architecture**: Secure data isolation using Supabase Row Level Security (RLS) to ensure document privacy.
- **High-Performance AI Stack**: 
  - **Embeddings**: NVIDIA Llama Nemotron 2048-dim vectors.
  - **LLM**: OpenRouter (Llama 3.3 / Gemini) for low-latency, cost-effective inference.

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router, Turbopack)
- **Database**: Supabase (PostgreSQL + pgvector)
- **Styling**: Vanilla CSS + Premium Glassmorphism Design
- **Icons**: Lucide React
- **Authentication**: Supabase Auth (OTP/Passwordless)

## 🏗 System Architecture

1.  **Ingestion**: PDFs are parsed, chunked, and embedded into 2048-dimensional vectors.
2.  **Storage**: Vectors are stored in a specialized `chunks` table with `hnsw` indexing for rapid similarity search.
3.  **Retrieval**: Queries are embedded in real-time and matched against the database using Cosine Similarity.
4.  **Augmentation**: The top-matched context chunks are injected into a hardened system prompt.
5.  **Generation**: The LLM generates a clinical, cited response based strictly on the provided context.

## 📦 Deployment & Setup

### Prerequisites
- Supabase Account (with pgvector enabled)
- OpenRouter API Key

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
OPENROUTER_API_KEY=your_key
```

### Database Setup
Execute the `supabase/schema.sql` in your Supabase SQL editor to initialize the vector tables and retrieval functions.

---
Built with a focus on performance, security, and corporate utility.
