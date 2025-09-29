import { useState, useRef, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import {
  CSS,
} from '@dnd-kit/utilities';
import { 
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Image,
  Code,
  Quote,
  Minus,
  Calendar,
  Table,
  Plus,
  GripVertical,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Lightbulb,
  Info,
  AlertTriangle,
  Zap,
  Columns,
  FileText,
  Link,
  Video,
  FileAudio,
  FileX,
  Calculator,
  Palette,
  MoreHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger 
} from "@/components/ui/popover";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

export type BlockType = 
  | 'text' 
  | 'heading_1' 
  | 'heading_2' 
  | 'heading_3' 
  | 'bulleted_list' 
  | 'numbered_list' 
  | 'quote' 
  | 'code' 
  | 'divider' 
  | 'image'
  | 'video'
  | 'audio'
  | 'file'
  | 'database'
  | 'calendar'
  | 'to_do'
  | 'toggle'
  | 'callout'
  | 'equation'
  | 'bookmark'
  | 'embed'
  | 'table'
  | 'column_list'
  | 'column'
  | 'template'
  | 'breadcrumb'
  | 'table_of_contents';

export interface BlockContent {
  text?: { content: string; annotations: any }[];
  checked?: boolean;
  language?: string;
  url?: string;
  caption?: string;
  color?: string;
  backgroundColor?: string;
  icon?: string;
  collapsed?: boolean;
  rich_text?: any[];
  children?: string[];
  [key: string]: any;
}

export interface Block {
  id: string;
  type: BlockType;
  content: BlockContent;
  properties?: Record<string, any>;
  children?: Block[];
}

interface BlockEditorProps {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
  onBlockSelect: (blockId: string) => void;
  selectedBlockId?: string;
}

const textColors = [
  { value: 'default', label: 'Padrão', color: 'currentColor' },
  { value: 'gray', label: 'Cinza', color: '#9B9B9B' },
  { value: 'brown', label: 'Marrom', color: '#D2691E' },
  { value: 'orange', label: 'Laranja', color: '#FF7F50' },
  { value: 'yellow', label: 'Amarelo', color: '#FFD700' },
  { value: 'green', label: 'Verde', color: '#32CD32' },
  { value: 'blue', label: 'Azul', color: '#4169E1' },
  { value: 'purple', label: 'Roxo', color: '#8A2BE2' },
  { value: 'pink', label: 'Rosa', color: '#FF69B4' },
  { value: 'red', label: 'Vermelho', color: '#DC143C' },
];

const backgroundColors = [
  { value: 'default', label: 'Padrão', color: 'transparent' },
  { value: 'gray_background', label: 'Fundo Cinza', color: '#F5F5F5' },
  { value: 'brown_background', label: 'Fundo Marrom', color: '#FDF5E6' },
  { value: 'orange_background', label: 'Fundo Laranja', color: '#FFF8DC' },
  { value: 'yellow_background', label: 'Fundo Amarelo', color: '#FFFACD' },
  { value: 'green_background', label: 'Fundo Verde', color: '#F0FFF0' },
  { value: 'blue_background', label: 'Fundo Azul', color: '#F0F8FF' },
  { value: 'purple_background', label: 'Fundo Roxo', color: '#F8F0FF' },
  { value: 'pink_background', label: 'Fundo Rosa', color: '#FFF0F5' },
  { value: 'red_background', label: 'Fundo Vermelho', color: '#FFF5F5' },
];

const calloutIcons = [
  { value: '💡', label: 'Lâmpada' },
  { value: '📝', label: 'Nota' },
  { value: '⚠️', label: 'Aviso' },
  { value: '❗', label: 'Importante' },
  { value: '💭', label: 'Pensamento' },
  { value: '🔥', label: 'Fogo' },
  { value: '⭐', label: 'Estrela' },
  { value: '📌', label: 'Alfinete' },
  { value: '🎯', label: 'Alvo' },
  { value: '🚀', label: 'Foguete' },
];

const blockTypes = [
  // Basic blocks
  { 
    category: 'Básicos',
    items: [
      { type: 'text' as BlockType, icon: Type, label: 'Texto', description: 'Apenas comece escrevendo texto simples.' },
      { type: 'heading_1' as BlockType, icon: Heading1, label: 'Título 1', description: 'Título de seção grande.' },
      { type: 'heading_2' as BlockType, icon: Heading2, label: 'Título 2', description: 'Título de seção médio.' },
      { type: 'heading_3' as BlockType, icon: Heading3, label: 'Título 3', description: 'Título de seção pequeno.' },
      { type: 'bulleted_list' as BlockType, icon: List, label: 'Lista com bullets', description: 'Crie uma lista simples.' },
      { type: 'numbered_list' as BlockType, icon: ListOrdered, label: 'Lista numerada', description: 'Crie uma lista com números.' },
      { type: 'to_do' as BlockType, icon: CheckSquare, label: 'Lista de tarefas', description: 'Acompanhe tarefas com uma checklist.' },
      { type: 'toggle' as BlockType, icon: ChevronRight, label: 'Lista toggle', description: 'Esconda e mostre conteúdo dentro de um toggle.' },
    ]
  },
  // Advanced blocks
  {
    category: 'Avançados',
    items: [
      { type: 'quote' as BlockType, icon: Quote, label: 'Citação', description: 'Capture uma citação.' },
      { type: 'callout' as BlockType, icon: AlertCircle, label: 'Callout', description: 'Chame atenção para uma ideia importante.' },
      { type: 'code' as BlockType, icon: Code, label: 'Código', description: 'Capture um trecho de código.' },
      { type: 'equation' as BlockType, icon: Calculator, label: 'Equação', description: 'Exiba notação matemática.' },
      { type: 'divider' as BlockType, icon: Minus, label: 'Divisor', description: 'Divida visualmente seu conteúdo.' },
    ]
  },
  // Media blocks
  {
    category: 'Mídia',
    items: [
      { type: 'image' as BlockType, icon: Image, label: 'Imagem', description: 'Carregue ou incorpore com um link.' },
      { type: 'video' as BlockType, icon: Video, label: 'Vídeo', description: 'Incorpore vídeos do YouTube, Vimeo, etc.' },
      { type: 'audio' as BlockType, icon: FileAudio, label: 'Áudio', description: 'Incorpore arquivos de áudio.' },
      { type: 'file' as BlockType, icon: FileX, label: 'Arquivo', description: 'Carregue qualquer tipo de arquivo.' },
      { type: 'bookmark' as BlockType, icon: Link, label: 'Bookmark', description: 'Salve um link para qualquer página web.' },
    ]
  },
  // Database blocks
  {
    category: 'Bancos de dados',
    items: [
      { type: 'database' as BlockType, icon: Table, label: 'Base de dados', description: 'Crie uma base de dados.' },
      { type: 'calendar' as BlockType, icon: Calendar, label: 'Calendário', description: 'Visualize dados em calendário.' },
    ]
  },
  // Layout blocks
  {
    category: 'Layout',
    items: [
      { type: 'column_list' as BlockType, icon: Columns, label: 'Colunas', description: 'Crie colunas lado a lado.' },
      { type: 'table' as BlockType, icon: Table, label: 'Tabela', description: 'Adicione uma tabela simples.' },
    ]
  }
];

// Sortable Block Component
interface SortableBlockProps {
  block: Block;
  index: number;
  onBlockSelect: (blockId: string) => void;
  selectedBlockId?: string;
  onUpdateBlock: (blockId: string, updates: Partial<Block>) => void;
  onDeleteBlock: (blockId: string) => void;
  onAddBlock: (type: BlockType, afterId?: string) => void;
  handleKeyDown: (e: React.KeyboardEvent, blockId: string) => void;
  showSlashMenu: boolean;
  setShowSlashMenu: (show: boolean) => void;
  setSlashMenuPosition: (pos: { top: number; left: number }) => void;
  setCurrentBlockId: (id: string | null) => void;
}

function SortableBlock({
  block,
  index,
  onBlockSelect,
  selectedBlockId,
  onUpdateBlock,
  onDeleteBlock,
  onAddBlock,
  handleKeyDown,
}: SortableBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="group relative flex items-start gap-2 py-1">
      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 mt-1">
        <Button
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0 cursor-grab hover-elevate"
          data-testid={`drag-handle-${block.id}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-3 w-3" />
        </Button>
        {/* Rest of the block controls */}
      </div>
      <div className="flex-1 min-w-0">
        {/* Block content rendering */}
      </div>
    </div>
  );
}

export default function BlockEditor({ blocks, onBlocksChange, onBlockSelect, selectedBlockId }: BlockEditorProps) {
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ top: 0, left: 0 });
  const [currentBlockId, setCurrentBlockId] = useState<string | null>(null);
  const slashMenuRef = useRef<HTMLDivElement>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = blocks.findIndex(block => block.id === active.id);
      const newIndex = blocks.findIndex(block => block.id === over?.id);
      
      const reorderedBlocks = arrayMove(blocks, oldIndex, newIndex);
      onBlocksChange(reorderedBlocks);
    }
  };

  // Close slash menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showSlashMenu && slashMenuRef.current && event.target instanceof Node) {
        if (!slashMenuRef.current.contains(event.target)) {
          setShowSlashMenu(false);
          setCurrentBlockId(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSlashMenu]);

  const addBlock = (type: BlockType, afterId?: string) => {
    const newBlock: Block = {
      id: `block-${Date.now()}`,
      type,
      content: getDefaultBlockContent(type),
      children: []
    };

    let newBlocks: Block[];
    if (afterId) {
      const index = blocks.findIndex(b => b.id === afterId);
      newBlocks = [...blocks];
      newBlocks.splice(index + 1, 0, newBlock);
    } else {
      newBlocks = [...blocks, newBlock];
    }

    onBlocksChange(newBlocks);
    setShowSlashMenu(false);
    setCurrentBlockId(null);
    
    // Focus the new block after a short delay
    setTimeout(() => {
      onBlockSelect(newBlock.id);
      const element = document.querySelector(`[data-testid="block-${newBlock.id}"]`) as HTMLInputElement;
      if (element) {
        element.focus();
      }
    }, 50);
  };

  const getDefaultBlockContent = (type: BlockType): BlockContent => {
    switch (type) {
      case 'to_do':
        return { checked: false, text: [{ content: '', annotations: {} }] };
      case 'toggle':
        return { collapsed: false, text: [{ content: '', annotations: {} }] };
      case 'callout':
        return { 
          icon: '💡', 
          color: 'default',
          backgroundColor: 'default',
          text: [{ content: '', annotations: {} }] 
        };
      case 'code':
        return { language: 'javascript', text: [{ content: '', annotations: {} }] };
      case 'divider':
        return {};
      case 'equation':
        return { text: [{ content: 'E = mc^2', annotations: {} }] };
      default:
        return { 
          text: [{ content: '', annotations: {} }],
          color: 'default',
          backgroundColor: 'default'
        };
    }
  };

  const updateBlock = (blockId: string, updates: Partial<Block>) => {
    const newBlocks = blocks.map(block => 
      block.id === blockId ? { ...block, ...updates } : block
    );
    onBlocksChange(newBlocks);
  };

  const updateBlockContent = (blockId: string, content: BlockContent) => {
    updateBlock(blockId, { content });
  };

  const updateBlockText = (blockId: string, text: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      const newContent = {
        ...block.content,
        text: [{ content: text, annotations: {} }]
      };
      updateBlockContent(blockId, newContent);
    }
  };

  const toggleCheckbox = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (block && block.type === 'to_do') {
      const newContent = {
        ...block.content,
        checked: !block.content.checked
      };
      updateBlockContent(blockId, newContent);
    }
  };

  const toggleCollapse = (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (block && block.type === 'toggle') {
      const newContent = {
        ...block.content,
        collapsed: !block.content.collapsed
      };
      updateBlockContent(blockId, newContent);
    }
  };

  const updateBlockColor = (blockId: string, color: string, isBackground = false) => {
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      const newContent = {
        ...block.content,
        [isBackground ? 'backgroundColor' : 'color']: color
      };
      updateBlockContent(blockId, newContent);
    }
  };

  const deleteBlock = (blockId: string) => {
    const newBlocks = blocks.filter(block => block.id !== blockId);
    onBlocksChange(newBlocks);
  };

  const handleKeyDown = (e: React.KeyboardEvent, blockId: string) => {
    if (e.key === '/') {
      const target = e.target as HTMLInputElement;
      const block = blocks.find(b => b.id === blockId);
      const textContent = block?.content?.text?.[0]?.content || '';
      
      // Only show slash menu if the input is empty or only contains '/'
      if (block && (textContent === '' || textContent === '/')) {
        e.preventDefault(); // Prevent the '/' from being typed
        setTimeout(() => {
          const rect = target.getBoundingClientRect();
          setSlashMenuPosition({
            top: rect.bottom + window.scrollY,
            left: rect.left + window.scrollX
          });
          setCurrentBlockId(blockId);
          setShowSlashMenu(true);
        }, 0);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      addBlock('text', blockId);
    } else if (e.key === 'Backspace') {
      const block = blocks.find(b => b.id === blockId);
      const textContent = block?.content?.text?.[0]?.content || '';
      if (block && textContent === '') {
        e.preventDefault();
        deleteBlock(blockId);
      }
    } else if (e.key === 'Escape') {
      setShowSlashMenu(false);
      setCurrentBlockId(null);
    }
  };

  const getBlockTextValue = (block: Block): string => {
    return block.content?.text?.[0]?.content || '';
  };

  const getBlockStyle = (block: Block) => {
    const color = block.content?.color;
    const backgroundColor = block.content?.backgroundColor;
    
    const textColor = color && color !== 'default' 
      ? textColors.find(c => c.value === color)?.color || 'currentColor'
      : 'currentColor';
      
    const bgColor = backgroundColor && backgroundColor !== 'default'
      ? backgroundColors.find(c => c.value === backgroundColor)?.color || 'transparent'
      : 'transparent';
    
    return {
      color: textColor,
      backgroundColor: bgColor,
    };
  };

  const renderBlock = (block: Block, index: number) => {
    const isSelected = selectedBlockId === block.id;
    const blockStyle = getBlockStyle(block);
    const textValue = getBlockTextValue(block);
    
    const commonProps = {
      className: `w-full border-none bg-transparent resize-none outline-none focus:ring-0 ${
        isSelected ? 'ring-2 ring-primary/20' : ''
      }`,
      value: textValue,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => 
        updateBlockText(block.id, e.target.value),
      onKeyDown: (e: React.KeyboardEvent) => handleKeyDown(e, block.id),
      onClick: () => onBlockSelect(block.id),
      placeholder: getPlaceholderText(block.type),
      'data-testid': `block-${block.id}`,
      style: blockStyle
    };

    const renderContent = () => {
      switch (block.type) {
        case 'heading_1':
          return (
            <input 
              {...commonProps}
              className={`${commonProps.className} text-3xl font-bold py-2`}
            />
          );
        case 'heading_2':
          return (
            <input 
              {...commonProps}
              className={`${commonProps.className} text-2xl font-semibold py-2`}
            />
          );
        case 'heading_3':
          return (
            <input 
              {...commonProps}
              className={`${commonProps.className} text-xl font-semibold py-1`}
            />
          );
        case 'bulleted_list':
          return (
            <div className="flex items-start gap-2">
              <span className="mt-2 text-muted-foreground">•</span>
              <input {...commonProps} />
            </div>
          );
        case 'numbered_list':
          return (
            <div className="flex items-start gap-2">
              <span className="mt-2 text-muted-foreground">{index + 1}.</span>
              <input {...commonProps} />
            </div>
          );
        case 'to_do':
          return (
            <div className="flex items-start gap-2">
              <Checkbox 
                checked={block.content.checked || false}
                onCheckedChange={() => toggleCheckbox(block.id)}
                className="mt-1.5"
              />
              <input 
                {...commonProps}
                className={`${commonProps.className} ${
                  block.content.checked ? 'line-through text-muted-foreground' : ''
                }`}
              />
            </div>
          );
        case 'toggle':
          return (
            <div>
              <div className="flex items-start gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 mt-1"
                  onClick={() => toggleCollapse(block.id)}
                >
                  {block.content.collapsed ? 
                    <ChevronRight className="h-4 w-4" /> : 
                    <ChevronDown className="h-4 w-4" />
                  }
                </Button>
                <input {...commonProps} />
              </div>
              {!block.content.collapsed && block.children && block.children.length > 0 && (
                <div className="ml-8 mt-2 space-y-1">
                  {block.children.map((child, idx) => renderBlock(child, idx))}
                </div>
              )}
            </div>
          );
        case 'callout':
          return (
            <div className="flex gap-3 p-4 rounded-lg border" style={{ backgroundColor: blockStyle.backgroundColor }}>
              <div className="text-lg leading-none">
                {block.content.icon || '💡'}
              </div>
              <input 
                {...commonProps}
                className={`${commonProps.className} flex-1`}
                placeholder="Escreva um callout..."
              />
            </div>
          );
        case 'quote':
          return (
            <div className="border-l-4 border-muted pl-4">
              <input 
                {...commonProps}
                className={`${commonProps.className} text-muted-foreground italic`}
              />
            </div>
          );
        case 'code':
          return (
            <div className="bg-muted rounded-md p-3 font-mono text-sm">
              <div className="flex justify-between items-center mb-2">
                <Select 
                  value={block.content.language || 'javascript'} 
                  onValueChange={(lang) => updateBlockContent(block.id, { ...block.content, language: lang })}
                >
                  <SelectTrigger className="w-32 h-6 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="javascript">JavaScript</SelectItem>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="java">Java</SelectItem>
                    <SelectItem value="css">CSS</SelectItem>
                    <SelectItem value="html">HTML</SelectItem>
                    <SelectItem value="sql">SQL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <textarea 
                {...commonProps}
                className={`${commonProps.className} bg-transparent min-h-[60px] font-mono`}
                rows={3}
              />
            </div>
          );
        case 'equation':
          return (
            <div className="bg-muted/50 rounded p-3 font-mono text-center">
              <input 
                {...commonProps}
                className={`${commonProps.className} text-center font-mono`}
                placeholder="E = mc^2"
              />
            </div>
          );
        case 'divider':
          return (
            <div className="flex items-center gap-2 py-4">
              <div className="flex-1 border-t border-border"></div>
            </div>
          );
        case 'image':
          return (
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Image className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Clique para carregar uma imagem</p>
            </div>
          );
        case 'video':
          return (
            <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
              <Video className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Incorporar vídeo do YouTube, Vimeo, etc.</p>
            </div>
          );
        case 'bookmark':
          return (
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Link className="h-4 w-4" />
                <input 
                  {...commonProps}
                  placeholder="Cole o link aqui..."
                  className={`${commonProps.className} text-sm`}
                />
              </div>
            </div>
          );
        case 'database':
          return (
            <div className="border border-border rounded-lg p-4 bg-muted/50">
              <div className="flex items-center gap-2 mb-2">
                <Table className="h-5 w-5" />
                <input 
                  {...commonProps}
                  placeholder="Base de dados sem título"
                  className={`${commonProps.className} font-semibold`}
                />
              </div>
              <p className="text-xs text-muted-foreground">Clique para configurar propriedades</p>
            </div>
          );
        default:
          return <input {...commonProps} className={`${commonProps.className} py-1`} />;
      }
    };

    return (
      <div key={block.id} className="group relative flex items-start gap-2 py-1">
        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 mt-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0 cursor-grab hover-elevate"
            data-testid={`drag-handle-${block.id}`}
          >
            <GripVertical className="h-3 w-3" />
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 hover-elevate"
                data-testid={`add-block-${block.id}`}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
              <div className="p-2">
                {blockTypes.map(category => (
                  <div key={category.category} className="mb-4">
                    <p className="text-xs text-muted-foreground mb-2 px-2 font-medium">{category.category}</p>
                    {category.items.map(blockType => (
                      <button
                        key={blockType.type}
                        onClick={() => addBlock(blockType.type, block.id)}
                        className="flex items-start gap-3 w-full p-2 hover:bg-muted rounded-md text-left hover-elevate"
                        data-testid={`add-${blockType.type}`}
                      >
                        <blockType.icon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{blockType.label}</p>
                          <p className="text-xs text-muted-foreground">{blockType.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 hover-elevate"
                data-testid={`color-${block.id}`}
              >
                <Palette className="h-3 w-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-3" align="start">
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-2">Cor do texto</p>
                  <div className="grid grid-cols-5 gap-1">
                    {textColors.map(color => (
                      <button
                        key={color.value}
                        onClick={() => updateBlockColor(block.id, color.value, false)}
                        className="w-6 h-6 rounded border-2 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color.color }}
                        title={color.label}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Cor de fundo</p>
                  <div className="grid grid-cols-5 gap-1">
                    {backgroundColors.map(color => (
                      <button
                        key={color.value}
                        onClick={() => updateBlockColor(block.id, color.value, true)}
                        className="w-6 h-6 rounded border-2 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color.color }}
                        title={color.label}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        
        <div className="flex-1 min-w-0">
          {renderContent()}
        </div>
      </div>
    );
  };

  const getPlaceholderText = (type: BlockType): string => {
    switch (type) {
      case 'heading_1': return 'Título 1';
      case 'heading_2': return 'Título 2';
      case 'heading_3': return 'Título 3';
      case 'bulleted_list': return 'Item da lista';
      case 'numbered_list': return 'Item da lista';
      case 'to_do': return 'Tarefa a fazer';
      case 'toggle': return 'Lista toggle';
      case 'quote': return 'Citação vazia';
      case 'callout': return 'Escreva um callout...';
      case 'code': return 'Digite seu código aqui...';
      case 'equation': return 'E = mc^2';
      case 'bookmark': return 'Cole o link aqui...';
      case 'database': return 'Base de dados sem título';
      default: return 'Digite \'/\' para ver comandos';
    }
  };

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="max-w-4xl mx-auto p-8">
        {blocks.length === 0 ? (
          <div className="py-8">
            <input
              placeholder="Digite '/' para comandos ou apenas comece a escrever..."
              className="w-full text-lg border-none bg-transparent outline-none focus:ring-0"
              onKeyDown={(e) => {
                if (e.key === '/') {
                  e.preventDefault();
                  setTimeout(() => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setSlashMenuPosition({
                      top: rect.bottom + window.scrollY,
                      left: rect.left + window.scrollX
                    });
                    setCurrentBlockId(null);
                    setShowSlashMenu(true);
                  }, 0);
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  addBlock('text');
                }
              }}
              data-testid="initial-input"
            />
          </div>
        ) : (
          <SortableContext 
            items={blocks.map(block => block.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {blocks.map((block, index) => renderBlock(block, index))}
            </div>
          </SortableContext>
        )}

        {showSlashMenu && (
          <div 
            ref={slashMenuRef}
            className="fixed bg-popover border border-border rounded-lg shadow-xl p-2 z-[100] w-80"
            style={{ 
              top: slashMenuPosition.top + 5,
              left: slashMenuPosition.left 
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-80 overflow-y-auto">
              {blockTypes.map(category => (
                <div key={category.category} className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2 px-2 font-medium">{category.category}</p>
                  {category.items.map(blockType => (
                    <button
                      key={blockType.type}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addBlock(blockType.type, currentBlockId || undefined);
                      }}
                      className="flex items-start gap-3 w-full p-3 hover:bg-accent rounded-md text-left transition-colors border-0 bg-transparent"
                      data-testid={`slash-${blockType.type}`}
                    >
                      <blockType.icon className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground">{blockType.label}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{blockType.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DndContext>
  );
}