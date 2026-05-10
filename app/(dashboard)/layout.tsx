import { redirect } from "next/navigation";
import { createClientServer } from "@/lib/supabase";
import Link from "next/link";
import { LayoutGrid, FileText, Settings, LogOut, ShieldCheck, MessageSquare } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClientServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch profile for role check
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, org_id")
    .eq("id", user.id)
    .single();

  // Fetch documents for the knowledge base list
  const { data: documents } = await supabase
    .from("documents")
    .select("filename")
    .eq("org_id", profile?.org_id)
    .eq("status", "ready")
    .limit(10);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border/50 glass flex flex-col">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="premium-gradient p-2 rounded-xl">
              <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight group-hover:text-primary transition-colors">PolicyPilot</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors text-muted-foreground hover:text-foreground">
            <MessageSquare className="w-5 h-5" />
            <span>Chat</span>
          </Link>
          
          {profile?.role === 'admin' && (
            <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary font-medium">
              <ShieldCheck className="w-5 h-5" />
              <span>Admin Panel</span>
            </Link>
          )}

          <div className="pt-8 pb-2 px-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Knowledge Base</p>
          </div>

          {documents?.map((doc, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground truncate">
              <FileText className="w-4 h-4 shrink-0 opacity-50" />
              <span className="truncate">{doc.filename}</span>
            </div>
          ))}
          
          {(!documents || documents.length === 0) && (
            <p className="px-4 text-xs text-muted-foreground/50 italic">No documents indexed.</p>
          )}
        </nav>

        <div className="p-4 mt-auto border-t border-border/50 space-y-4">
          <div className="px-4 py-2">
            <p className="text-sm font-medium truncate">{profile?.full_name}</p>
            <p className="text-xs text-muted-foreground truncate capitalize">{profile?.role}</p>
          </div>
          <form action="/api/auth/logout" method="POST">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/5 transition-colors">
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
