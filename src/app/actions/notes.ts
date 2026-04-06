'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function saveNote({ 
  topicId, 
  nodeId, 
  topicName, 
  content 
}: { 
  topicId: string, 
  nodeId: string, 
  topicName: string, 
  content: string 
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error("Unauthorized")

  const { data, error } = await supabase
    .from('notes')
    .upsert({
      user_id: user.id,
      topic_id: topicId,
      node_id: nodeId,
      topic: topicName,
      note_content: content,
      updated_at: new Date().toISOString()
    }, {
      onConflict: 'user_id,node_id' 
    })
    .select()

  if (error) {
     console.error("Save Note Error:", error)
     return { error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/notes')
  return { success: true, data }
}

export async function deleteNote(noteId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', noteId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  revalidatePath('/notes')
  return { success: true }
}

export async function getNoteForNode(nodeId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', user.id)
    .eq('node_id', nodeId)
    .single()

  return data
}
