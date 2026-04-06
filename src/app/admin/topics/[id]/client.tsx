"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Sparkles, Save, Layers, Trash2 } from "lucide-react";
import { generateContentForNode, updateNodeContent, createNode, deleteNode } from "@/app/actions";

export default function AdminNodeClient({ topic }: { topic: any }) {
  const [selectedNode, setSelectedNode] = useState<any>(topic.nodes[0] || null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreatingNode, setIsCreatingNode] = useState(false);
  const [newNodeTitle, setNewNodeTitle] = useState("");
  
  // local edits
  const [shortNotes, setShortNotes] = useState(selectedNode?.shortNotes || "");
  const [detailedNotes, setDetailedNotes] = useState(selectedNode?.detailedNotes || "");

  const handleSelectNode = (node: any) => {
    setSelectedNode(node);
    setShortNotes(node.shortNotes || "");
    setDetailedNotes(node.detailedNotes || "");
  };

  const handleGenerate = async () => {
    if (!selectedNode) return;
    setIsGenerating(true);
    try {
      const updatedNode = await generateContentForNode(selectedNode.id, "Generate quick summary and details.");
      setShortNotes(updatedNode.shortNotes || "");
      setDetailedNotes(updatedNode.detailedNotes || "");
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!selectedNode) return;
    setIsSaving(true);
    try {
      await updateNodeContent(selectedNode.id, {
        shortNotes,
        detailedNotes,
      });
      alert("Saved!");
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateNode = async () => {
    try {
      const parentId = selectedNode ? selectedNode.id : null;
      const newNode = await createNode(topic.id, parentId, newNodeTitle);
      setNewNodeTitle("");
      setIsCreatingNode(false);
      handleSelectNode(newNode);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteNode = async () => {
    if (!selectedNode || !confirm("Are you sure you want to delete this node? Child nodes will be unset.")) return;
    try {
      await deleteNode(selectedNode.id, topic.id);
      setSelectedNode(null);
    } catch (e) {
      console.error(e);
    }
  };

  // Build recursive tree for sidebar visualization
  const buildTree = (nodes: any[], parentId: string | null = null): any[] => {
    return nodes
      .filter((n) => n.parentId === parentId)
      .map((n) => ({
        ...n,
        children: buildTree(nodes, n.id),
      }));
  };

  const nodeTree = buildTree(topic.nodes);

  const renderNodeTree = (nodes: any[], depth = 0) => {
    return nodes.map((node) => (
      <div key={node.id} className="flex flex-col gap-2">
        <Card 
          className={`cursor-pointer transition-colors ${selectedNode?.id === node.id ? 'border-primary ring-1 ring-primary' : 'hover:border-primary/50'}`}
          onClick={() => handleSelectNode(node)}
          style={{ marginLeft: `${depth * 1.5}rem` }}
        >
          <CardHeader className="p-3 flex flex-row items-center gap-3">
            <div className="bg-muted p-1.5 rounded flex-shrink-0">
               <Layers className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <CardTitle className="text-sm">{node.title}</CardTitle>
          </CardHeader>
        </Card>
        {node.children && node.children.length > 0 && (
          <div className="flex flex-col gap-2 border-l-2 ml-4 pl-2 border-muted">
            {renderNodeTree(node.children, depth + 1)}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className="flex gap-6 h-full">
      {/* Node List Sidebar */}
      <div className="w-1/3 border-r pr-6 flex flex-col gap-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{topic.title}</h2>
          {selectedNode && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedNode(null)}>
              Clear Selection
            </Button>
          )}
        </div>
        
        <div className="flex flex-col gap-3">
          {nodeTree.length === 0 ? (
            <p className="text-muted-foreground text-sm">No nodes yet.</p>
          ) : (
            renderNodeTree(nodeTree)
          )}
        </div>
        
        <Dialog open={isCreatingNode} onOpenChange={setIsCreatingNode}>
          <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 mt-4 border-dashed w-full">
            {selectedNode ? `+ Add Child Node to ${selectedNode.title}` : "+ Create Root Node"}
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Concept Node</DialogTitle>
              <DialogDescription>
                {selectedNode ? `This will be a child of "${selectedNode.title}".` : "This will be a root node."}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
               <Label>Node Title</Label>
               <Input 
                 value={newNodeTitle} 
                 onChange={e => setNewNodeTitle(e.target.value)} 
                 placeholder="e.g. Backpropagation" 
                 className="mt-2"
               />
            </div>
            <DialogFooter>
               <Button onClick={handleCreateNode} disabled={!newNodeTitle}>Create Node</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Editor Main Content */}
      <div className="w-2/3 flex flex-col gap-6">
        {selectedNode ? (
          <>
            <div className="flex justify-between items-center bg-card p-6 rounded-xl border">
              <div>
                <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-1">Editing Node</p>
                <h3 className="text-2xl font-bold">{selectedNode.title}</h3>
              </div>
              <div className="flex items-center gap-3 flex-wrap justify-end">
                 <Button variant="secondary" onClick={handleGenerate} disabled={isGenerating}>
                    <Sparkles className="w-4 h-4 mr-2 text-emerald-500" />
                    {isGenerating ? "Generating..." : "Generate AI Content"}
                 </Button>
                 <Button onClick={handleSave} disabled={isSaving}>
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? "Saving..." : "Save Changes"}
                 </Button>
                 <Button variant="destructive" size="icon" onClick={handleDeleteNode}>
                    <Trash2 className="w-4 h-4" />
                 </Button>
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Content Editor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Short Notes (Quick Revision)</Label>
                  <Textarea 
                     value={shortNotes} 
                     onChange={e => setShortNotes(e.target.value)} 
                     placeholder="Enter brief notes..."
                     className="min-h-[100px]"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Detailed Explanation</Label>
                  <Textarea 
                     value={detailedNotes} 
                     onChange={e => setDetailedNotes(e.target.value)} 
                     placeholder="Enter comprehensive details..."
                     className="min-h-[200px]"
                  />
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-xl bg-muted/10 p-8">
            <Layers className="w-12 h-12 mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-foreground">No Node Selected</h3>
            <p className="mt-2 text-center max-w-sm">
              Click on a node in the left hierarchy to select it. Once selected, you can edit its content, generate AI notes, delete it, or attach child sub-nodes to it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
