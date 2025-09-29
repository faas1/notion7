import { useState } from 'react';
import BlockEditor, { Block } from '../BlockEditor';

const initialBlocks: Block[] = [
  {
    id: 'block-1',
    type: 'heading1',
    content: 'Começando com o Notion'
  },
  {
    id: 'block-2',
    type: 'text',
    content: 'Bem-vindo ao Notion! Esta é uma página de exemplo.'
  },
  {
    id: 'block-3',
    type: 'heading2',
    content: 'Primeiro, o básico:'
  },
  {
    id: 'block-4',
    type: 'bulletList',
    content: 'Clique em qualquer lugar e comece a digitar'
  },
  {
    id: 'block-5',
    type: 'bulletList',
    content: 'Digite / para ver tipos de conteúdo que você adicionar: títulos, vídeos, sub-páginas, etc.'
  },
  {
    id: 'block-6',
    type: 'quote',
    content: 'Este é um bloco alternativo. Clique no triângulo no lado para ver links úteis!'
  }
];

export default function BlockEditorExample() {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [selectedBlockId, setSelectedBlockId] = useState<string>();

  return (
    <div className="min-h-screen bg-background">
      <BlockEditor 
        blocks={blocks}
        onBlocksChange={setBlocks}
        onBlockSelect={setSelectedBlockId}
        selectedBlockId={selectedBlockId}
      />
    </div>
  );
}