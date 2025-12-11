import React from 'react';
import { useIdeaStore, IdeaNode } from '@/store/useIdeaStore';
import { IdeaInput } from './IdeaInput';

// Helper to find children
const getChildren = (nodes: IdeaNode[], parentId: string) => {
  return nodes.filter((node) => node.data.parentId === parentId);
};

// Recursive Item Component
const ListItem = ({ node, nodes }: { node: IdeaNode; nodes: IdeaNode[] }) => {
  const children = getChildren(nodes, node.id);

  return (
    <li className="mb-2">
      <div className="flex items-center gap-2 p-2 border rounded-lg bg-white shadow-sm">
        <div className="flex-1">
          <div className="font-medium">{node.data.label}</div>
          <div className="text-xs text-gray-500">{node.data.timestamp}</div>
        </div>
      </div>
      
      {/* Nested List */}
      {(children.length > 0 || true) && ( // Always show nested area to allow adding children? Or only if children exist?
         // Let's show input for adding child
        <div className="ml-6 mt-2 border-l-2 border-gray-100 pl-4">
          {children.length > 0 && (
            <ul className="space-y-2">
              {children.map((child) => (
                <ListItem key={child.id} node={child} nodes={nodes} />
              ))}
            </ul>
          )}
          {/* Input to add child to this node */}
          <div className="mt-2">
             <IdeaInput parentId={node.id} placeholder="하위 아이디어 추가..." className="h-8 text-sm" />
          </div>
        </div>
      )}
    </li>
  );
};

export function IdeaListView() {
  const nodes = useIdeaStore((state) => state.nodes);
  
  // Root nodes are those with no parentId
  const rootNodes = nodes.filter((node) => !node.data.parentId);

  return (
    <div className="p-4 space-y-4 pb-20">
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">새로운 주제 시작하기</h2>
        <IdeaInput placeholder="메인 아이디어 입력..." />
      </div>

      <ul className="space-y-4">
        {rootNodes.map((node) => (
          <ListItem key={node.id} node={node} nodes={nodes} />
        ))}
      </ul>
      
      {rootNodes.length === 0 && (
        <div className="text-center text-gray-400 mt-10">
          등록된 아이디어가 없습니다. <br />
          새로운 아이디어를 입력해보세요!
        </div>
      )}
    </div>
  );
}
