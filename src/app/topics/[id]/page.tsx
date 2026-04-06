import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import TopicVisualizer from "@/components/visualizer/topic-visualizer";

const prisma = new PrismaClient();

export default async function TopicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      nodes: {
        include: {
          questions: true,
          flashcards: true,
          codeExamples: true,
        }
      }
    }
  });

  if (!topic) {
    notFound();
  }

  return (
    <div className="flex-1 w-full h-[calc(100vh-4rem)] flex overflow-hidden">
      <TopicVisualizer topic={topic} />
    </div>
  );
}
