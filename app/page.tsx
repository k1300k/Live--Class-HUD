"use client";

import React, { useState, useMemo } from 'react';
import ReactFlow, { 
  Background, 
  Controls, 
  ReactFlowProvider,
  useNodesState,
  useEdgesState
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Network, List as ListIcon } from 'lucide-react';

import { useIdeaStore } from '@/store/useIdeaStore';
import MindMapNode from '@/components/MindMapNode';
import { IdeaListView } from '@/components/IdeaListView';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');
  
  const { 
    nodes, 
    edges, 
    onNodesChange, 
    onEdgesChange 
  } = useIdeaStore();

  const nodeTypes = useMemo(() => ({ mindMap: MindMapNode }), []);

  return (
    <main className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 z-10 shadow-sm shrink-0">
        <h1 className="text-xl font-bold text-gray-800">IdeaTree</h1>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setViewMode(prev => prev === 'graph' ? 'list' : 'graph')}
          title={viewMode === 'graph' ? "Switch to List View" : "Switch to Graph View"}
        >
          {viewMode === 'graph' ? <ListIcon className="h-5 w-5" /> : <Network className="h-5 w-5" />}
        </Button>
      </header>

      {/* Content */}
      <div className="flex-1 relative">
        {viewMode === 'graph' ? (
          <div className="w-full h-full">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={nodeTypes}
              fitView
              className="bg-gray-50"
              defaultEdgeOptions={{
                type: 'smoothstep', // 'smoothstep' or 'bezier'
                animated: true,
                style: { stroke: '#b1b1b7', strokeWidth: 2 },
              }}
              minZoom={0.1}
            >
              <Background gap={20} color="#e5e7eb" />
              <Controls />
            </ReactFlow>
          </div>
        ) : (
          <div className="w-full h-full overflow-y-auto">
            <div className="max-w-md mx-auto">
               <IdeaListView />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
