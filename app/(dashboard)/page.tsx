"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, LayoutGrid, FileText, Loader2 } from "lucide-react";

export default function ChatPage() {
  const [messages, setMessages] = useState<any[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '**PolicyPilot Knowledge Assistant.** Provide a query to retrieve information from company documents.',
      created_at: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ question: input }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.answer, sources: data.sources }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Error: Failed to connect to AI." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-background to-background">
      {/* Header */}
      <header className="p-6 border-b border-border/50 glass flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="premium-gradient p-2 rounded-xl">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold">PolicyPilot Assistant</h2>
            <p className="text-xs text-muted-foreground">Sourced from company documents</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <div className="p-4 rounded-full bg-primary/10">
              <MessageSquare className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Ask me anything</h3>
              <p className="text-sm max-w-xs">Try: "What is our holiday policy?" or "How do I set up my VPN?"</p>
            </div>
          </div>
        )}
        
        <AnimatePresence>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${m.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className={`p-2 rounded-xl h-fit ${m.role === "user" ? "bg-primary text-white" : "glass border-white/10"}`}>
                {m.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`max-w-[80%] space-y-2 ${m.role === "user" ? "text-right" : ""}`}>
                <div className={`p-4 rounded-2xl ${m.role === "user" ? "premium-gradient text-white" : "glass border-white/10"}`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                </div>
                {m.sources && (
                  <div className="flex flex-wrap gap-2 justify-start">
                    {m.sources.map((s: any, j: number) => (
                      <div key={j} className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 border border-white/5 text-[10px] text-muted-foreground">
                        <FileText className="w-3 h-3 text-primary" />
                        {s.filename}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="p-2 rounded-xl glass border-white/10 h-fit">
                <Bot className="w-5 h-5" />
              </div>
              <div className="glass border-white/10 p-4 rounded-2xl flex items-center gap-3">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground italic">Thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input */}
      <footer className="p-6">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto relative group">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about company policies..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-6 pr-16 py-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-300 group-hover:border-white/20"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl premium-gradient text-white transition-all duration-300 disabled:opacity-50 disabled:grayscale hover:shadow-lg hover:shadow-primary/20"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </footer>
    </div>
  );
}

function MessageSquare({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
  );
}
