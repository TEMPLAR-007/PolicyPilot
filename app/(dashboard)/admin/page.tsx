import { createClientServer } from "@/lib/supabase";
import Link from "next/link";
import { Plus, FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";

export default async function AdminPage() {
  const supabase = await createClientServer();
  
  // Get current user's profile to get org_id
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user?.id)
    .single();

  // Get documents for this org
  const { data: documents } = await supabase
    .from("documents")
    .select("*")
    .eq("org_id", profile?.org_id)
    .order("created_at", { ascending: false });

  // Get total queries (user messages)
  const { count: queryCount } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .eq("org_id", profile?.org_id)
    .eq("role", "user");

  // Get recent queries for activity feed
  const { data: recentQueries } = await supabase
    .from("messages")
    .select("*, profiles(full_name)")
    .eq("org_id", profile?.org_id)
    .eq("role", "user")
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="p-8 space-y-8 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Document Management</h1>
          <p className="text-muted-foreground mt-1">Upload and manage your company knowledge base.</p>
        </div>
        <Link href="/admin/upload" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Upload PDF
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="premium-card p-6 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total Documents</p>
            <FileText className="w-4 h-4 text-primary opacity-50" />
          </div>
          <p className="text-4xl font-bold">{documents?.length || 0}</p>
        </div>
        
        <div className="premium-card p-6 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total Queries</p>
            <Clock className="w-4 h-4 text-primary opacity-50" />
          </div>
          <p className="text-4xl font-bold">{queryCount || 0}</p>
        </div>

        <div className="premium-card p-6 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">System Status</p>
            <CheckCircle className="w-4 h-4 text-green-500 opacity-50" />
          </div>
          <p className="text-xl font-bold text-green-500">All Systems Online</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Document Table */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Document Repository</h2>
          <div className="premium-card overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-white/5 border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 text-sm font-medium">Filename</th>
                  <th className="px-6 py-4 text-sm font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {documents?.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="font-medium truncate max-w-[200px]">{doc.filename}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {doc.status === "ready" && <span className="w-2 h-2 rounded-full bg-green-500" />}
                        {doc.status === "processing" && <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />}
                        <span className="text-xs capitalize text-muted-foreground">{doc.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Queries */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Activity</h2>
          <div className="premium-card p-6 space-y-4">
            {recentQueries?.map((q: any) => (
              <div key={q.id} className="flex gap-4 pb-4 border-b border-border/50 last:border-0 last:pb-0">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                  <span className="text-xs font-bold">{q.profiles?.full_name?.[0] || 'U'}</span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm line-clamp-2 italic">"{q.content}"</p>
                  <p className="text-[10px] text-muted-foreground">
                    {q.profiles?.full_name || 'Anonymous'} • {new Date(q.created_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {(!recentQueries || recentQueries.length === 0) && (
              <p className="text-sm text-center py-8 text-muted-foreground">No recent activity.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
