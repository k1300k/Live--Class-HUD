import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  Node,
  Edge,
  OnNodesChange,
  OnEdgesChange,
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
} from 'reactflow';
import { v4 as uuidv4 } from 'uuid';

// Define the custom data interface for our nodes
export interface IdeaNodeData {
  label: string;
  timestamp: string;
  parentId?: string | null;
}

// Extend the ReactFlow Node type
export type IdeaNode = Node<IdeaNodeData>;

interface IdeaState {
  nodes: IdeaNode[];
  edges: Edge[];
  
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  
  addNode: (params: { label: string; x?: number; y?: number; parentId?: string | null }) => void;
  updateNode: (id: string, data: Partial<IdeaNodeData>) => void;
  deleteNode: (id: string) => void;
}

export const useIdeaStore = create<IdeaState>()(
  persist(
    (set, get) => ({
      nodes: [],
      edges: [],

      onNodesChange: (changes: NodeChange[]) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes) as IdeaNode[],
        });
      },

      onEdgesChange: (changes: EdgeChange[]) => {
        set({
          edges: applyEdgeChanges(changes, get().edges),
        });
      },

      addNode: ({ label, x, y, parentId }) => {
        const id = uuidv4();
        const timestamp = new Date().toLocaleString('ko-KR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });

        // Default position or calculated based on parent
        let position = { x: x ?? 0, y: y ?? 0 };
        
        if (parentId) {
            const parentNode = get().nodes.find(n => n.id === parentId);
            if (parentNode) {
                // Simple auto-layout logic: Place below parent
                // Add some random offset to X to avoid perfect overlap if adding multiple children
                const offset = (Math.random() - 0.5) * 100;
                position = {
                    x: parentNode.position.x + offset,
                    y: parentNode.position.y + 150, 
                };
            }
        }

        const newNode: IdeaNode = {
          id,
          type: 'mindMap',
          position,
          data: {
            label,
            timestamp,
            parentId: parentId || null,
          },
        };

        set((state) => {
          const newNodes = [...state.nodes, newNode];
          const newEdges = [...state.edges];

          if (parentId) {
            newEdges.push({
              id: `e${parentId}-${id}`,
              source: parentId,
              target: id,
              type: 'smoothstep', // or 'bezier'
              animated: true,
            });
          }

          return { nodes: newNodes, edges: newEdges };
        });
      },

      updateNode: (id, data) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === id
              ? { ...node, data: { ...node.data, ...data } }
              : node
          ),
        }));
      },

      deleteNode: (id) => {
        set((state) => {
          const nodesToCheck = [id];
          const nodesToDelete = new Set<string>();
          
          // Optional: Cascade delete (if parent deleted, delete children?)
          // For now, let's just delete the node and connected edges.
          // If we want cascade, we'd traverse down. 
          // Let's stick to simple delete for now, but ensure edges are gone.
          
          const newNodes = state.nodes.filter((node) => node.id !== id);
          const newEdges = state.edges.filter(
            (edge) => edge.source !== id && edge.target !== id
          );

          return { nodes: newNodes, edges: newEdges };
        });
      },
    }),
    {
      name: 'idea-tree-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
