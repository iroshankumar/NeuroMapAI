import Link from "next/link";
import { LayoutDashboard, Database, Sparkles } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-muted/20 flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold px-2">Admin Dashboard</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin">
            <span className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted hover:text-foreground text-muted-foreground transition-colors">
              <LayoutDashboard className="w-4 h-4" />
              Topics
            </span>
          </Link>
          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-primary uppercase tracking-wider">AI Tools</p>
          </div>
          <Link href="#">
            <span className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted hover:text-foreground text-muted-foreground transition-colors cursor-not-allowed opacity-50">
              <Sparkles className="w-4 h-4" />
              Generate Workflow (Coming Soon)
            </span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-background p-8">
        {children}
      </main>
    </div>
  );
}
