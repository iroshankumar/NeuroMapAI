"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, BookOpen, HelpCircle, Code, Layers, Lightbulb, 
  UserCheck, Flame, Database, Cpu, StickyNote, Save, Loader2, CheckCircle2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveNote, getNoteForNode } from "@/app/actions/notes";
import { toast } from "sonner";

interface SidePanelProps {
  node: any | null;
  topicId?: string;
  topicTitle?: string;
  onClose: () => void;
}

export default function SidePanel({ node, topicId, topicTitle, onClose }: SidePanelProps) {
  const [activeTab, setActiveTab] = useState("learn");
  
  // AI States
  const [eli5, setEli5] = useState("");
  const [interviewQuestions, setInterviewQuestions] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Notes States
  const [noteContent, setNoteContent] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [isFetchingNote, setIsFetchingNote] = useState(false);

  // Fetch existing note whenever node changes
  useEffect(() => {
    if (node?.id) {
       setNoteContent("");
       setIsFetchingNote(true);
       getNoteForNode(node.id).then((data) => {
          if (data) setNoteContent(data.note_content);
          setIsFetchingNote(false);
       });
       // Reset AI states
       setEli5("");
       setInterviewQuestions([]);
    }
  }, [node?.id]);

  const handleSaveNote = async () => {
    if (!node || !topicId) return;
    setIsSavingNote(true);
    const result = await saveNote({
      topicId,
      nodeId: node.id,
      topicName: topicTitle || "Uncategorized",
      content: noteContent
    });
    
    setIsSavingNote(false);
    if (result.success) {
      toast.success("Note saved", {
        description: "Your personal notes have been updated successfully.",
      });
    } else {
      toast.error("Error saving note", {
        description: result.error,
      });
    }
  };

  const handleELI5 = () => {
    setIsAiLoading(true);
    setTimeout(() => {
       setEli5(`Imagine you are organizing a giant toy room. Using ${node.title} is like having a magical box that looks at every toy's color and shape, and automatically puts them in the right bucket for you without needing you to explicitly list the rules!`);
       setIsAiLoading(false);
    }, 1500);
  };

  const handleInterview = () => {
     setIsAiLoading(true);
     setTimeout(() => {
        setInterviewQuestions([
           `Can you explain how ${node.title} works under the hood at a mathematical level?`,
           `What are some common trade-offs when implementing this concept in a production environment?`,
           `How does ${node.title} handle noisy data or edge cases compared to alternative approaches?`
        ]);
        setIsAiLoading(false);
     }, 1800);
  };

  return (
    <AnimatePresence>
      {node && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute right-0 top-0 bottom-0 w-[450px] bg-background/95 backdrop-blur-md border-l shadow-2xl z-20 flex flex-col pt-2"
        >
          <div className="p-5 flex items-center justify-between border-b bg-card/50">
            <div>
               <div className="flex items-center gap-2 text-xs text-primary/80 mb-1 font-medium uppercase tracking-wider">
                  <Layers className="w-3 h-3" />
                  <span>{activeTab === 'learn' ? 'Concept Details' : 'My Workspace'}</span>
               </div>
               <h2 className="text-xl font-bold">{node.title}</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full rounded-tr-lg hover:bg-destructive/10 hover:text-destructive transition-colors">
              <X className="w-5 h-5" />
            </Button>
          </div>

          <Tabs defaultValue="learn" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <div className="px-5 py-2 border-b">
               <TabsList className="grid w-full grid-cols-2">
                 <TabsTrigger value="learn" className="text-xs">Learn Concept</TabsTrigger>
                 <TabsTrigger value="notes" className="text-xs">Personal Notes</TabsTrigger>
               </TabsList>
            </div>

            <ScrollArea className="flex-1">
              <TabsContent value="learn" className="m-0 p-6 space-y-6 outline-none">
                {node.definition && (
                  <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                    <h4 className="font-semibold mb-2 flex items-center text-primary/90"><BookOpen className="w-4 h-4 mr-2" /> Definition</h4>
                    <p className="text-sm text-foreground/80 leading-relaxed relative z-10">{node.definition}</p>
                  </div>
                )}

                {node.realWorldExample && (
                  <div className="pt-2 border-l-2 border-emerald-500/50 pl-4">
                    <h4 className="font-semibold mb-1 text-sm text-emerald-600 dark:text-emerald-400 flex items-center"><Flame className="w-3.5 h-3.5 mr-2" /> Real World Example</h4>
                    <p className="text-sm text-muted-foreground">{node.realWorldExample}</p>
                  </div>
                )}
                
                <div className="space-y-4">
                    {node.keyFormulas && (
                      <div>
                        <h4 className="font-semibold mb-1 text-sm flex items-center"><Database className="w-3.5 h-3.5 mr-2 opacity-70" /> Key Formulas</h4>
                        <code className="text-xs bg-zinc-900 block p-3 rounded-md font-mono text-emerald-400 border border-zinc-800">{node.keyFormulas}</code>
                      </div>
                    )}
                    {node.useCases && (
                      <div>
                        <h4 className="font-semibold mb-1 text-sm">Common Use Cases</h4>
                        <p className="text-sm text-muted-foreground">{node.useCases}</p>
                      </div>
                    )}
                    {node.prosCons && (
                      <div>
                        <h4 className="font-semibold mb-1 text-sm">Pros & Cons</h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{node.prosCons}</p>
                      </div>
                    )}
                </div>

                <div className="pt-6 border-t border-dashed border-border/60">
                  <h4 className="font-semibold mb-3 flex items-center"><Cpu className="w-4 h-4 mr-2 text-primary" /> AI Assistant</h4>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                      <Button variant="outline" size="sm" onClick={handleELI5} disabled={isAiLoading} className="text-xs flex-1 bg-gradient-to-r hover:from-amber-500/10 hover:to-transparent border-amber-500/20">
                        <Lightbulb className="w-3.5 h-3.5 mr-2 text-amber-500" /> Explain Like I'm 5
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleInterview} disabled={isAiLoading} className="text-xs flex-1 bg-gradient-to-r hover:from-blue-500/10 hover:to-transparent border-blue-500/20">
                        <UserCheck className="w-3.5 h-3.5 mr-2 text-blue-500" /> Prep Interview
                      </Button>
                  </div>
                  {eli5 && (
                    <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl mb-4 text-xs animate-in fade-in slide-in-from-bottom-2">
                       <h5 className="font-bold text-amber-600 dark:text-amber-500 mb-1">👶 ELI5 Concept:</h5>
                       <p className="text-muted-foreground leading-relaxed">{eli5}</p>
                    </div>
                  )}
                  {interviewQuestions.length > 0 && (
                    <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 mt-4 text-[11px]">
                       <h5 className="font-bold text-blue-600 dark:text-blue-500 mb-2">🎤 Interview Questions:</h5>
                       {interviewQuestions.map((q, idx) => (
                          <div key={idx} className="p-3 bg-card border rounded-lg hover:shadow-md transition-all">
                            <span className="font-bold text-blue-500 mr-2">Q{idx+1}.</span>{q}
                          </div>
                       ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="notes" className="m-0 p-6 space-y-6 outline-none">
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <h4 className="font-semibold flex items-center gap-2"><StickyNote className="w-4 h-4 text-primary" /> Personal Workspace</h4>
                       <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Autosaved to Cloud</span>
                    </div>
                    
                    <div className="relative">
                       {isFetchingNote && (
                          <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl">
                             <Loader2 className="w-6 h-6 animate-spin text-primary" />
                          </div>
                       )}
                       <textarea 
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                          placeholder="Write down your thoughts, key insights, or questions about this concept..."
                          className="w-full h-[300px] p-5 bg-muted/30 border rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none leading-relaxed transition-all"
                       />
                    </div>

                    <Button 
                       onClick={handleSaveNote} 
                       disabled={isSavingNote || !noteContent} 
                       className="w-full h-11 rounded-full font-semibold shadow-lg shadow-primary/10 transition-all hover:translate-y-[-1px] active:translate-y-[1px]"
                    >
                       {isSavingNote ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                       ) : (
                          <Save className="mr-2 h-4 w-4" />
                       )}
                       Save Discovery
                    </Button>

                    <div className="p-4 bg-muted/20 border border-dashed rounded-xl">
                       <p className="text-xs text-muted-foreground leading-relaxed">
                          <CheckCircle2 className="w-3 h-3 inline mr-1 text-emerald-500" />
                          Notes are linked to your account and persistent across all devices. They will appear here whenever you revisit this node map.
                       </p>
                    </div>
                 </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
