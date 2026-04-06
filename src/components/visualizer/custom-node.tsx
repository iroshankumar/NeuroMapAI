"use client";

import { Handle, Position } from "reactflow";

export default function CustomNode({ data }: { data: any }) {
  return (
    <div className={`relative flex items-center shadow-md rounded-[8px] bg-[#1a2f33] border text-white transition-all cursor-pointer group
      ${data.isSearchResult ? 'border-blue-400 ring-4 ring-blue-500/50 scale-105 z-50' : 'border-[#233f44] hover:bg-[#203a3f]'}`}>
      <Handle type="target" position={Position.Left} className="opacity-0 w-1 h-1" />
      
      <div className="px-4 py-2 flex items-center justify-center min-w-[150px] min-h-[35px]">
         <span className="font-medium text-xs break-words text-center">{data.label}</span>
      </div>

      <Handle type="source" position={Position.Right} className="opacity-0 w-1 h-1" />

      {/* Expand/Collapse Toggle */}
      {data.hasChildren && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            if(data.onToggle) data.onToggle();
          }}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-[#1a2f33] border-2 border-background text-[10px] rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-[#2d4b52] z-10 transition-colors cursor-pointer"
        >
          {data.isCollapsed ? '+' : '<'}
        </button>
      )}
    </div>
  );
}
