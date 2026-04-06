import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, StickyNote, Trash2, ExternalLink, Search, Filter } from "lucide-react";
import { deleteNote } from "@/app/actions/notes";

export default async function NotesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: notes } = await supabase
    .from("notes")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
       <div className="mb-8">
        <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>

      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
           <h1 className="text-4xl font-extrabold tracking-tight mb-2">My Knowledge Base</h1>
           <p className="text-muted-foreground text-lg italic">
             All your custom insights, stored securely in the cloud.
           </p>
        </div>
        
        <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search notes..." 
                className="pl-10 pr-4 py-2 bg-muted/50 border rounded-full text-sm outline-none focus:ring-2 focus:ring-primary/20 w-64"
              />
            </div>
            <Button variant="outline" size="icon" className="rounded-full">
               <Filter className="w-4 h-4" />
            </Button>
        </div>
      </header>

      {!notes || notes.length === 0 ? (
        <div className="text-center py-32 bg-muted/10 border border-dashed rounded-3xl">
           <StickyNote className="w-16 h-16 mx-auto mb-6 text-muted-foreground opacity-10" />
           <h2 className="text-xl font-bold mb-2">Your library is empty</h2>
           <p className="text-muted-foreground mb-8 max-w-sm mx-auto leading-relaxed">
             Go to any topic roadmap and start writing down your visual learning discoveries.
           </p>
           <Link href="/topics">
             <Button className="rounded-full px-8 shadow-xl shadow-primary/10">Browse Roadmaps</Button>
           </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
           {notes.map((note) => (
             <Card 
               key={note.id} 
               className="group hover:border-primary/50 transition-all shadow-sm hover:shadow-lg bg-card/50 overflow-hidden"
             >
               <CardHeader className="pb-3 border-b border-border/40 relative">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                       <span className="bg-primary/10 text-primary text-[10px] uppercase font-bold py-1 px-3 rounded-full">
                         {note.topic || "Untitled"}
                       </span>
                       <span className="text-xs text-muted-foreground flex items-center">
                          Updated {new Date(note.updated_at).toLocaleDateString()}
                       </span>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                       <Link href={`/topics/${note.topic_id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                             <ExternalLink className="w-4 h-4" />
                          </Button>
                       </Link>
                       <form action={async () => {
                         'use server';
                         await deleteNote(note.id);
                       }}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10">
                              <Trash2 className="w-4 h-4" />
                          </Button>
                       </form>
                    </div>
                  </div>
               </CardHeader>
               <CardContent className="p-6">
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap font-medium">
                     {note.note_content}
                  </p>
                  
                  {/* Footer metadata about node */}
                  <div className="mt-6 flex items-center gap-2 text-[10px] text-muted-foreground border-t pt-4 border-dashed border-border/60">
                     <span className="bg-muted px-2 py-0.5 rounded">NodeID: {note.node_id}</span>
                  </div>
               </CardContent>
             </Card>
           ))}
        </div>
      )}
    </div>
  );
}
