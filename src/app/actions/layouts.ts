'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function saveNodeLayout({
  topicId,
  nodeId,
  position
}: {
  topicId: string,
  nodeId: string,
  position: { x: number, y: number }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error("Unauthorized")

  const { data, error } = await supabase
    .from('user_node_layouts')
    .upsert({
      user_id: user.id,
      topic_id: topicId,
      node_id: nodeId,
      position_x: position.x,
      position_y: position.y,
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'user_id,topic_id,node_id'
    })
    .select()

  if (error) {
     console.error("Save Layout Error:", error)
     return { error: error.message }
  }

  return { success: true, data }
}

export async function getUserLayoutsForTopic(topicId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from('user_node_layouts')
    .select('*')
    .eq('user_id', user.id)
    .eq('topic_id', topicId)

  return data || []
}
