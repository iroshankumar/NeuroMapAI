import { PrismaClient } from "@prisma/client";
import { notFound } from "next/navigation";
import AdminNodeClient from "./client";

const prisma = new PrismaClient();

export default async function AdminTopicDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      nodes: {
        orderBy: { order: "asc" }
      }
    }
  });

  if (!topic) notFound();

  return <AdminNodeClient topic={topic} />;
}
