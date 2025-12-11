import { act } from '@testing-library/react';
import { create } from 'zustand';
import { useIdeaStore } from '../store/useIdeaStore';

// Mock persist middleware to avoid localStorage issues in test environment
jest.mock('zustand/middleware', () => ({
  persist: (config: any) => (set: any, get: any, api: any) => config(set, get, api),
  createJSONStorage: () => ({
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  }),
}));

describe('useIdeaStore', () => {
  beforeEach(() => {
    // Reset store before each test
    act(() => {
      useIdeaStore.setState({ nodes: [], edges: [] });
    });
  });

  it('should start with empty nodes and edges', () => {
    const { nodes, edges } = useIdeaStore.getState();
    expect(nodes).toEqual([]);
    expect(edges).toEqual([]);
  });

  it('should add a node', () => {
    act(() => {
      useIdeaStore.getState().addNode({
        label: 'Test Idea',
        x: 0,
        y: 0,
      });
    });

    const { nodes } = useIdeaStore.getState();
    expect(nodes).toHaveLength(1);
    expect(nodes[0].data.label).toBe('Test Idea');
    expect(nodes[0].type).toBe('mindMap');
    expect(nodes[0].data.timestamp).toBeDefined();
  });

  it('should add a child node and connect it automatically', () => {
    // Add parent
    act(() => {
      useIdeaStore.getState().addNode({
        label: 'Parent',
        x: 0,
        y: 0,
      });
    });

    const parentId = useIdeaStore.getState().nodes[0].id;

    // Add child
    act(() => {
      useIdeaStore.getState().addNode({
        label: 'Child',
        parentId,
        x: 100,
        y: 100,
      });
    });

    const { nodes, edges } = useIdeaStore.getState();
    expect(nodes).toHaveLength(2);
    expect(edges).toHaveLength(1);
    
    expect(edges[0].source).toBe(parentId);
    expect(edges[0].target).toBe(nodes[1].id);
  });

  it('should update a node label', () => {
    act(() => {
      useIdeaStore.getState().addNode({ label: 'Original', x: 0, y: 0 });
    });
    
    const nodeId = useIdeaStore.getState().nodes[0].id;

    act(() => {
      useIdeaStore.getState().updateNode(nodeId, { label: 'Updated' });
    });

    const { nodes } = useIdeaStore.getState();
    expect(nodes[0].data.label).toBe('Updated');
  });

  it('should delete a node and connected edges', () => {
     // Add parent
     act(() => {
      useIdeaStore.getState().addNode({ label: 'Parent', x: 0, y: 0 });
    });
    const parentId = useIdeaStore.getState().nodes[0].id;

    // Add child
    act(() => {
      useIdeaStore.getState().addNode({ label: 'Child', parentId, x: 0, y: 0 });
    });

    expect(useIdeaStore.getState().nodes).toHaveLength(2);
    expect(useIdeaStore.getState().edges).toHaveLength(1);

    // Delete parent
    act(() => {
      useIdeaStore.getState().deleteNode(parentId);
    });

    const { nodes, edges } = useIdeaStore.getState();
    // Should remove parent. Depending on logic, child might stay or cascade delete.
    // Basic reactflow behavior removes the node. Edges connected to it usually get cleaned up by reactflow's onNodesChange/onEdgesChange or custom logic.
    // For this simple store, we'll verify the node is gone.
    expect(nodes.find(n => n.id === parentId)).toBeUndefined();
    // Edges connected to deleted node should be removed (handled by logic we will implement)
    expect(edges).toHaveLength(0);
  });
});
