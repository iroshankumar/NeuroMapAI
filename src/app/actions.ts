"use server";

import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

export async function createTopic(title: string, category: string, description: string) {
  const topic = await prisma.topic.create({
    data: {
      title,
      category,
      description,
    },
  });
  revalidatePath("/admin");
  revalidatePath("/topics");
  return topic;
}

export async function deleteTopic(id: string) {
  await prisma.topic.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/topics");
}

export async function deleteNode(id: string, topicId: string) {
  await prisma.node.delete({ where: { id } });
  revalidatePath(`/admin/topics/${topicId}`);
  revalidatePath(`/topics/${topicId}`);
}

export async function createNode(topicId: string, parentId: string | null, title: string) {
  const node = await prisma.node.create({
    data: {
      topicId,
      parentId,
      title,
    },
  });
  revalidatePath(`/admin/topics/${topicId}`);
  revalidatePath(`/topics/${topicId}`);
  return node;
}

export async function updateNodeContent(
  nodeId: string, 
  data: { shortNotes?: string, detailedNotes?: string, importance?: string }
) {
  const node = await prisma.node.update({
    where: { id: nodeId },
    data,
  });
  revalidatePath(`/admin/topics/${node.topicId}`);
  revalidatePath(`/topics/${node.topicId}`);
  return node;
}

// Mock AI Action
export async function generateContentForNode(nodeId: string, instruction: string) {
  await new Promise(res => setTimeout(res, 1500)); // simulate AI delay
  
  // Update node with dummy AI generated content
  const node = await prisma.node.update({
    where: { id: nodeId },
    data: {
      shortNotes: "[AI Generated] This concept is a core foundational pillar. It enables advanced decision making by abstracting away manual rules.",
      detailedNotes: "[AI Generated] \n\n1. It uses algorithms designed to recognize patterns.\n2. The system improves its performance automatically over time.\n3. It is vastly scalable.",
    }
  });

  revalidatePath(`/admin/topics/${node.topicId}`);
  revalidatePath(`/topics/${node.topicId}`);
  return node;
}
