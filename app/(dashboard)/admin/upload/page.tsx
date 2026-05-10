"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, CheckCircle, Loader2, AlertCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  async function handleUpload() {
    if (!file) return;
    setStatus("uploading");
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from("profiles")
        .select("org_id")
        .eq("id", user?.id)
        .single();

      if (!profile?.org_id) throw new Error("Organization not found");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("orgId", profile.org_id);
      formData.append("userId", user!.id);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      setStatus("success");
      setTimeout(() => router.push("/admin"), 1500);
    } catch (err: any) {
      setError(err.message);
      setStatus("error");
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Upload Policy</h1>
        <p className="text-muted-foreground mt-1">Add a new PDF document to your knowledge base.</p>
      </div>

      <div 
        className={`premium-card p-12 border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center space-y-4 ${
          file ? "border-primary/50 bg-primary/5" : "border-white/10 hover:border-white/20"
        }`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const droppedFile = e.dataTransfer.files[0];
          if (droppedFile?.type === "application/pdf") setFile(droppedFile);
        }}
      >
        <div className="premium-gradient p-4 rounded-2xl shadow-lg">
          <Upload className="w-8 h-8 text-white" />
        </div>
        
        <div className="text-center">
          {file ? (
            <div className="space-y-2">
              <p className="font-medium text-lg">{file.name}</p>
              <button onClick={() => setFile(null)} className="text-sm text-red-400 hover:underline flex items-center gap-1 mx-auto">
                <X className="w-3 h-3" /> Remove
              </button>
            </div>
          ) : (
            <>
              <p className="text-lg font-medium">Click to upload or drag and drop</p>
              <p className="text-sm text-muted-foreground">Only PDF files are supported for now</p>
            </>
          )}
        </div>

        <input 
          type="file" 
          accept=".pdf" 
          className="hidden" 
          id="file-upload" 
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        {!file && (
          <label htmlFor="file-upload" className="btn-primary cursor-pointer">
            Select File
          </label>
        )}
      </div>

      <AnimatePresence>
        {status !== "idle" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="premium-card p-6 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              {status === "uploading" && <Loader2 className="w-6 h-6 text-primary animate-spin" />}
              {status === "success" && <CheckCircle className="w-6 h-6 text-green-500" />}
              {status === "error" && <AlertCircle className="w-6 h-6 text-red-500" />}
              
              <div>
                <p className="font-semibold">
                  {status === "uploading" && "Processing Document..."}
                  {status === "success" && "Upload Successful!"}
                  {status === "error" && "Upload Failed"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {status === "uploading" && "We're chunking and embedding your document."}
                  {status === "success" && "Your document is ready for queries."}
                  {status === "error" && error}
                </p>
              </div>
            </div>
            
            {status === "error" && (
              <button onClick={() => setStatus("idle")} className="text-sm hover:underline">Try Again</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end gap-4">
        <button onClick={() => router.back()} className="px-6 py-3 rounded-xl hover:bg-white/5 transition-colors">Cancel</button>
        <button 
          disabled={!file || status === "uploading"} 
          onClick={handleUpload}
          className="btn-primary"
        >
          {status === "uploading" ? "Processing..." : "Confirm Upload"}
        </button>
      </div>
    </div>
  );
}
