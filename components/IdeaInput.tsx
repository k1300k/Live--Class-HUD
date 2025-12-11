import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useIdeaStore } from '@/store/useIdeaStore';

interface IdeaInputProps {
  parentId?: string | null;
  placeholder?: string;
  className?: string;
  onSuccess?: () => void;
}

export function IdeaInput({ parentId = null, placeholder = "아이디어를 입력하세요...", className, onSuccess }: IdeaInputProps) {
  const [text, setText] = useState('');
  const addNode = useIdeaStore((state) => state.addNode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    // For list view, we might not have exact coordinates.
    // addNode handles default 0,0 if not provided.
    // If we are adding a root node in list view, maybe we want it somewhat organized?
    // For now, let the store handle it.
    
    addNode({
      label: text,
      parentId: parentId,
      // If parentId is null (root), maybe randomized position to avoid overlap if adding multiple from list
      x: parentId ? undefined : Math.random() * 500,
      y: parentId ? undefined : Math.random() * 500,
    });

    setText('');
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className={`flex gap-2 ${className}`}>
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="flex-1"
      />
      <Button type="submit" size="icon">
        <Plus className="h-4 w-4" />
      </Button>
    </form>
  );
}
