import { PrismaClient } from "@prisma/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Trash2, Edit } from "lucide-react";
import { createTopic, deleteTopic } from "@/app/actions";

const prisma = new PrismaClient();

export default async function AdminTopicsPage() {
  const topics = await prisma.topic.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { nodes: true } } }
  });

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Topics</h1>
          <p className="text-muted-foreground mt-1">Create, edit, and delete revision topcis.</p>
        </div>
        
        <Dialog>
          <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
            <Plus className="w-4 h-4 mr-2" />
            Create Topic
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Topic</DialogTitle>
              <DialogDescription>Add a new topic to start building a roadmap.</DialogDescription>
            </DialogHeader>
            <form action={async (formData) => {
              "use server"
              const title = formData.get("title") as string;
              const category = formData.get("category") as string;
              const description = formData.get("description") as string;
              await createTopic(title, category, description);
            }}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input name="title" required placeholder="e.g. Neural Networks" />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input name="category" required placeholder="e.g. Deep Learning" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input name="description" placeholder="Short description..." />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Create Topic</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {topics.map((topic) => (
          <Card key={topic.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between">
                <span className="text-xs font-medium text-primary uppercase tracking-wider mb-2">{topic.category}</span>
              </div>
              <CardTitle>{topic.title}</CardTitle>
              <CardDescription className="line-clamp-2">{topic.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{topic._count.nodes} concepts/nodes connected.</p>
            </CardContent>
            <CardFooter className="bg-muted/50 py-3 gap-2 justify-end">
              <Button variant="ghost" size="sm" className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </Button>
              <Link href={`/admin/topics/${topic.id}`}>
                <Button size="sm">
                  <Edit className="w-4 h-4 mr-2" /> Manage Nodes
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
