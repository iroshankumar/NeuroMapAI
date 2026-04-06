import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, PlusCircle, Layout, StickyNote, Clock, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch user notes
  const { data: notes, error: notesError } = await supabase
    .from("notes")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">
          Welcome, <span className="text-primary">{user.user_metadata?.full_name || user.email?.split('@')[0]}</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Track your learning progress and manage your personal AI/ML revision notes.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <StickyNote className="w-4 h-4" /> Personal Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{notes?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Total across all topics</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
               <BookOpen className="w-4 h-4" /> Revision Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-1">Active learning maps</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
               <Clock className="w-4 h-4" /> Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">5 Days</div>
            <p className="text-xs text-muted-foreground mt-1">Keep it up!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Recent Notes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Your Recent Notes</h2>
            <Link href="/notes">
              <Button variant="ghost" size="sm">View all notes</Button>
            </Link>
          </div>

          {notes && notes.length > 0 ? (
            <div className="space-y-4">
              {notes.slice(0, 5).map((note) => (
                <Card key={note.id} className="hover:border-primary/50 transition-all">
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-xs font-semibold text-primary/80 uppercase tracking-wider mb-1">{note.topic || "Untitled Topic"}</p>
                        <h3 className="text-lg font-bold">Node ID: {note.node_id?.slice(0, 8)}...</h3>
                      </div>
                      <Link href={`/topics/${note.topic_id}`}>
                         <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ArrowRight className="w-4 h-4" />
                         </Button>
                      </Link>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 italic">
                      "{note.note_content}"
                    </p>
                    <div className="mt-4 flex items-center text-[10px] text-muted-foreground">
                       <Clock className="w-3 h-3 mr-1" />
                       Updated {new Date(note.updated_at).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 border border-dashed rounded-xl">
               <StickyNote className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-20" />
               <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
               <p className="text-muted-foreground mb-6 max-w-xs mx-auto">
                 Go to any topic map and add your first personal note in the side panel.
               </p>
               <Link href="/topics">
                 <Button>Start Learning</Button>
               </Link>
            </div>
          )}
        </div>

        {/* Right Column: Quick Actions */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Quick Actions</h2>
          <div className="grid gap-4">
             <Link href="/topics">
                <Button className="w-full justify-start h-14 px-6 text-base" variant="outline">
                   <Layout className="w-5 h-5 mr-4 text-blue-500" /> Browse Roadmaps
                </Button>
             </Link>
             <Button className="w-full justify-start h-14 px-6 text-base" variant="outline" disabled>
                <PlusCircle className="w-5 h-5 mr-4 text-emerald-500" /> Create Custom Roadmap
             </Button>
          </div>

          <Card className="border-dashed bg-muted/10">
             <CardHeader>
                <CardTitle className="text-sm">Pro Tip</CardTitle>
             </CardHeader>
             <CardContent className="text-xs text-muted-foreground leading-relaxed">
                Nodes can be rearranged! Click "Edit Layout" in any topic to save your own custom view of the AI world.
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
