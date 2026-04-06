import { PrismaClient } from "@prisma/client";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const prisma = new PrismaClient();

export default async function TopicsPage() {
  const topics = await prisma.topic.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { nodes: true },
      },
    },
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Browse Topics</h1>
          <p className="text-muted-foreground mt-1">Select a topic to start your interactive revision session.</p>
        </div>
        <Link href="/admin">
          <Button variant="outline">Manage Topics (Admin)</Button>
        </Link>
      </div>

      {topics.length === 0 ? (
        <div className="text-center py-20 bg-muted/20 border rounded-xl">
          <h2 className="text-xl font-semibold mb-2">No topics found.</h2>
          <p className="text-muted-foreground mb-4">Go to the admin dashboard to create your first topic.</p>
          <Link href="/admin">
            <Button>Go to Admin</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.map((topic) => (
            <Link key={topic.id} href={`/topics/${topic.id}`}>
              <Card className="hover:border-primary/50 transition-all cursor-pointer h-full drop-shadow-sm hover:drop-shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                     <span className="text-xs font-medium text-primary/80 uppercase tracking-wider mb-2 bg-primary/10 px-2 py-0.5 rounded-full">
                       {topic.category}
                     </span>
                  </div>
                  <CardTitle className="text-xl">{topic.title}</CardTitle>
                  <CardDescription className="line-clamp-2 mt-2">
                    {topic.description || "No description provided."}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <span className="bg-secondary/50 px-2 py-1 rounded-md">
                      {topic._count.nodes} concepts
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
