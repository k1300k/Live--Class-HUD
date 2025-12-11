import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIdeaStore, IdeaNodeData } from '@/store/useIdeaStore';

const MindMapNode = ({ id, data, selected }: NodeProps<IdeaNodeData>) => {
  const addNode = useIdeaStore((state) => state.addNode);

  const handleAddChild = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the node again or deselecting
    addNode({
      label: '새로운 아이디어',
      parentId: id,
    });
  };

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center min-w-20 min-h-20 p-4 rounded-full bg-white border-2 border-black transition-all duration-200",
        selected && "ring-4 ring-indigo-500/50 border-indigo-600"
      )}
    >
      {/* Target Handle (Top) */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-2 h-2 !bg-transparent !border-0" 
      />

      <div className="text-center">
        <div className="font-medium text-sm text-gray-900 break-words max-w-[150px]">
          {data.label}
        </div>
        <div className="text-[10px] text-gray-500 mt-1">
          {data.timestamp}
        </div>
      </div>

      {/* Source Handle (Bottom) */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-2 h-2 !bg-transparent !border-0"
      />

      {/* Add Child Button (Visible when selected) */}
      {selected && (
        <button
          onClick={handleAddChild}
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 shadow-md transition-colors z-50"
          aria-label="Add child node"
        >
          <Plus size={16} />
        </button>
      )}
    </div>
  );
};

export default memo(MindMapNode);
