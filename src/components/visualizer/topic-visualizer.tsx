"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import ReactFlow, {
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import CustomNode from "./custom-node";
import SidePanel from "./side-panel";
import { ArrowLeft, Save, Map, LayoutGrid, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import dagre from "dagre";
import { saveNodeLayout, getUserLayoutsForTopic } from "@/app/actions/layouts";
import { toast } from "sonner";
import { useTheme } from "next-themes";

const DARK_EDGE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#a855f7", "#ec4899", "#f43f5e", "#0ea5e9"];
const LIGHT_EDGE_COLORS = ["#1d4ed8", "#047857", "#b45309", "#6b21a8", "#be185d", "#be123c", "#0369a1"];

function getEdgeColor(id: string, theme: string | undefined) {
    const palette = theme === 'dark' ? DARK_EDGE_COLORS : LIGHT_EDGE_COLORS;
    let hash = 0;
    for(let i=0; i<id.length; i++) hash += id.charCodeAt(i);
    return palette[hash % palette.length];
}

const nodeTypes = {
  custom: CustomNode,
};

// Auto layout algorithm using dagre
const getLayoutedElements = (nodes: any[], edges: any[], direction = "LR") => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  const nodeWidth = 200;
  const nodeHeight = 50;
  
  dagreGraph.setGraph({ rankdir: direction, nodesep: 15, ranksep: 80 });
  
  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });
  
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });
  
  dagre.layout(dagreGraph);
  
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });
  
  return { nodes: layoutedNodes, edges };
};

export default function TopicVisualizer({ topic }: { topic: any }) {
  const { theme } = useTheme();
  const [selectedNodeData, setSelectedNodeData] = useState<any | null>(null);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    topic.nodes.forEach((n: any) => {
      const hasChildren = topic.nodes.some((c: any) => c.parentId === n.id);
      if (hasChildren) {
        initial.add(n.id);
      }
    });
    return initial;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [rfInstance, setRfInstance] = useState<any>(null);
  const [isLayoutSaving, setIsLayoutSaving] = useState(false);
  const [userLayouts, setUserLayouts] = useState<any[]>([]);

  // Load User Layouts on mount
  useEffect(() => {
    getUserLayoutsForTopic(topic.id).then(setUserLayouts);
  }, [topic.id]);

  // Toggle Collapse State
  const toggleCollapse = useCallback((nodeId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  // Compute visibility of nodes based on collapsed state
  const visibleNodesAndEdges = useMemo(() => {
    const hiddenNodes = new Set<string>();
    
    // Auto-expand overrides
    const effectiveCollapsedIds = new Set(collapsedIds);
    if (searchQuery.length > 2) {
      const q = searchQuery.toLowerCase();
      topic.nodes.forEach((n: any) => {
        if (n.title.toLowerCase().includes(q)) {
          let tempId = n.parentId;
          while (tempId) {
             effectiveCollapsedIds.delete(tempId);
             const parent = topic.nodes.find((p: any) => p.id === tempId);
             tempId = parent?.parentId;
          }
        }
      });
    }

    // Find all descendants of collapsed nodes
    const findDescendants = (parentId: string) => {
      topic.nodes.forEach((n: any) => {
        if (n.parentId === parentId) {
          hiddenNodes.add(n.id);
          findDescendants(n.id);
        }
      });
    };
    
    effectiveCollapsedIds.forEach(id => findDescendants(id));

    const visibleNodesList = topic.nodes.filter((n: any) => !hiddenNodes.has(n.id));
    const activeEdges = visibleNodesList.filter((n: any) => n.parentId).map((node: any) => ({
      id: `e-${node.parentId}-${node.id}`,
      source: node.parentId,
      target: node.id,
      type: 'default',
      style: { strokeWidth: 2, stroke: getEdgeColor(node.parentId, theme) },
    }));

    return { visibleNodesList, activeEdges };
  }, [topic, collapsedIds, theme]);

  const initialNodes = useMemo(() => {
    return visibleNodesAndEdges.visibleNodesList.map((node: any) => {
        // Check if node has children
        const hasChildren = topic.nodes.some((n: any) => n.parentId === node.id);
        
        // Find saved position for this specific node
        const savedLayout = userLayouts.find(l => l.node_id === node.id);

        return {
          id: node.id,
          type: "custom",
          position: savedLayout 
            ? { x: savedLayout.position_x, y: savedLayout.position_y }
            : { x: 0, y: 0 },
          data: {
            label: node.title,
            hasChildren,
            isCollapsed: collapsedIds.has(node.id),
            isSearchResult: searchQuery.length > 2 && node.title.toLowerCase().includes(searchQuery.toLowerCase()),
            onToggle: () => toggleCollapse(node.id),
            ...node,
          },
        }
    });
  }, [visibleNodesAndEdges, topic.nodes, collapsedIds, toggleCollapse, searchQuery, userLayouts]);

  const initialEdges = visibleNodesAndEdges.activeEdges;

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Apply layout on mount and when collapsed state changes
  useEffect(() => {
    // Only apply dagre auto-layout if user doesn't have ANY saved positions for this topic
    if (userLayouts.length === 0) {
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
        initialNodes,
        initialEdges
      );
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    } else {
      setNodes(initialNodes);
      setEdges(initialEdges);
    }
    
    // Auto center the view after the expanded nodes render
    if (rfInstance) {
      setTimeout(() => {
        rfInstance.fitView({ duration: 800, padding: 0.2 });
      }, 50);
    }
  }, [initialNodes, initialEdges, setNodes, setEdges, rfInstance, userLayouts.length === 0]);

  const onConnect = useCallback((params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    setSelectedNodeData(node.data);
  }, []);

  const onNodeDragStop = useCallback(async (_: any, node: any) => {
    setIsLayoutSaving(true);
    const result = await saveNodeLayout({
       topicId: topic.id,
       nodeId: node.id,
       position: node.position
    });
    
    if (!result.success) {
      toast.error("Layout Sync Error", {
        description: "Your new node position could not be saved to your cloud profile."
      });
    }
    setIsLayoutSaving(false);
  }, [topic.id, toast]);

  return (
    <div style={{ width: '100%', height: 'calc(100vh - 4rem)' }} className="relative bg-background">
      {/* Top Floating Controls */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-3">
        <Link href="/topics" className="flex items-center gap-2 px-4 py-2 bg-card border rounded-full shadow-sm hover:shadow-md hover:bg-muted text-sm font-medium transition-all group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Library
        </Link>
        <div className="h-6 w-[1px] bg-border mx-1" />
        <div className="flex items-center gap-2 px-3 py-2 bg-card/80 backdrop-blur-md border rounded-full text-[10px] uppercase font-bold tracking-widest text-muted-foreground shadow-sm">
           {isLayoutSaving ? (
              <>
                 <Loader2 className="w-3 h-3 animate-spin text-primary" />
                 Saving Layout...
              </>
           ) : (
              <>
                 <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                 Auto-Saving Cloud
              </>
           )}
        </div>
      </div>

      {/* Floating Search Bar */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-sm">
        <div className="relative group">
          <input
            type="text"
            placeholder="Search concepts (e.g. YOLO, Clustering)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-5 py-3 pl-12 bg-card/80 backdrop-blur-md border rounded-full shadow-lg outline-none focus:ring-2 focus:ring-primary/50 text-sm group-hover:bg-card transition-colors"
          />
          <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60 group-hover:text-primary transition-colors" />
        </div>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDragStop={onNodeDragStop}
        onInit={setRfInstance}
        nodeTypes={nodeTypes}
        fitView
        className="bg-transparent"
        minZoom={0.1}
      >
        <Controls />
      </ReactFlow>

      {/* Embedded CSS for Dark Mode Controls */}
      <style dangerouslySetInnerHTML={{__html: `
        .react-flow__controls-button {
          background-color: hsl(var(--card)) !important;
          border-bottom: 1px solid hsl(var(--border)) !important;
          fill: hsl(var(--foreground)) !important;
          transition: background-color 0.2s;
        }
        .react-flow__controls-button:hover {
          background-color: hsl(var(--muted)) !important;
        }
        .react-flow__controls {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
          border-radius: 6px !important;
          overflow: hidden !important;
          border: 1px solid hsl(var(--border)) !important;
        }
      `}} />

      {/* Side Panel Overlay */}
      <SidePanel 
        node={selectedNodeData} 
        topicId={topic.id}
        topicTitle={topic.title}
        onClose={() => setSelectedNodeData(null)} 
      />
    </div>
  );
}
