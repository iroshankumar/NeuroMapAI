import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Database, Bot, Share2, Sparkles, Network, ArrowRight } from "lucide-react";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@/lib/supabase/server";

const prisma = new PrismaClient();

// Optional: Dynamic fetch of categories if we want to from the DB,
// but for the landing page static predefined categories also work.
const CATEGORIES = [
  { icon: Brain, title: "Machine Learning", desc: "Supervised, Unsupervised, NLP & Vision fundamentals.", color: "text-blue-500" },
  { icon: Network, title: "Deep Learning", desc: "Neural Networks, CNNs, RNNs, and Model Architectures.", color: "text-purple-500" },
  { icon: Sparkles, title: "GenAI", desc: "LLMs, Transformers, Diffusion Models, Prompt Engineering.", color: "text-emerald-500" },
  { icon: Database, title: "RAG & Vector DBs", desc: "Embeddings, Semantic Search, Chunking.", color: "text-orange-500" },
  { icon: Share2, title: "MLOps", desc: "Deployment, CI/CD, Model Monitoring, Model Serving.", color: "text-pink-500" },
];

export default async function Home() {
  const prisma = new PrismaClient();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const topics = await prisma.topic.findMany({ select: { id: true, title: true, category: true } });

  return (
    <div className="flex flex-col items-center flex-1">
      {/* Hero Section */}
      <section className="w-full py-24 md:py-32 lg:py-40 bg-gradient-to-b from-background via-background to-secondary/20 flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px] pointer-events-none" />
        <div className="relative z-10 max-w-[800px] flex flex-col items-center space-y-8">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm text-primary">
            <Sparkles className="mr-2 h-3.5 w-3.5" />
            <span>Interactive Node-Based Learning Platform</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight drop-shadow-sm">
            Master AI & ML with <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
               Visual Mind Maps
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-[600px] leading-relaxed">
            Accelerate your technical interview prep. Explore concepts through dynamic, interactive node graphs, structured notes, and flashcards.
          </p>
          <div className="flex items-center gap-4 pt-4">
            {user ? (
               <Link href="/dashboard">
                 <Button size="lg" className="h-12 px-8 font-semibold rounded-full group">
                   Go to Dashboard
                   <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                 </Button>
               </Link>
            ) : (
               <Link href="/signup">
                 <Button size="lg" className="h-12 px-8 font-semibold rounded-full">
                   Join for Free
                 </Button>
               </Link>
            )}
            <Link href="/topics">
              <Button size="lg" variant="outline" className="h-12 px-8 font-semibold rounded-full hover:bg-primary/5 transition-colors">
                Explore Topics
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="w-full max-w-6xl px-4 py-16">
        <div className="mb-12">
          <h2 className="text-3xl font-bold tracking-tight mb-2">Explore Domains</h2>
          <p className="text-muted-foreground">Select a category to view Interactive Roadmaps.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, i) => (
             <Card key={i} className="group hover:border-primary/50 transition-colors cursor-pointer bg-card/50 hover:bg-card">
               <CardHeader>
                 <div className="mb-4 bg-background p-3 w-fit rounded-xl border">
                    <cat.icon className={`w-8 h-8 ${cat.color}`} />
                 </div>
                 <CardTitle className="group-hover:text-primary transition-colors">{cat.title}</CardTitle>
                 <CardDescription className="text-sm py-1">{cat.desc}</CardDescription>
               </CardHeader>
             </Card>
          ))}
        </div>
      </section>

      {/* Available Topics from DB Section */}
      {topics.length > 0 && (
         <section className="w-full max-w-6xl px-4 py-16 border-t border-border/50">
            <div className="mb-8 flex items-center justify-between">
              <div>
                 <h2 className="text-2xl font-bold tracking-tight mb-1">Recent Topics</h2>
                 <p className="text-muted-foreground text-sm">Recently created or updated topics.</p>
              </div>
              <Link href="/topics">
                <Button variant="ghost">View All</Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {topics.map(topic => (
                  <Link key={topic.id} href={`/topics/${topic.id}`}>
                    <Card className="hover:border-primary/50 transition-all hover:shadow-md h-full">
                       <CardContent className="p-6">
                          <p className="text-xs font-semibold text-primary/80 uppercase tracking-wider mb-2">{topic.category}</p>
                          <h3 className="text-lg font-bold">{topic.title}</h3>
                       </CardContent>
                    </Card>
                  </Link>
               ))}
            </div>
         </section>
      )}
    </div>
  );
}
