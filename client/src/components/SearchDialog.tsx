import { useState, useEffect } from "react";
import { 
  Search, 
  FileText, 
  Calendar, 
  Users, 
  Database,
  Clock,
  Hash,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle 
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface SearchResult {
  id: string;
  title: string;
  type: 'page' | 'database' | 'person' | 'date';
  content?: string;
  location?: string;
  lastModified?: Date;
  icon?: any;
}

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onResultSelect: (result: SearchResult) => void;
}

const mockResults: SearchResult[] = [
  {
    id: '1',
    title: 'Começando com o Notion',
    type: 'page',
    content: 'Primeiro, o básico: Clique em qualquer lugar e comece a digitar...',
    location: 'Páginas Pessoais',
    lastModified: new Date('2025-01-10'),
    icon: FileText
  },
  {
    id: '2',
    title: 'Gerenciamento de Tarefas',
    type: 'database',
    content: 'Base de dados para acompanhar projetos e tarefas da equipe',
    location: 'Trabalho',
    lastModified: new Date('2025-01-08'),
    icon: Database
  },
  {
    id: '3',
    title: 'Reunião de Planejamento Q1',
    type: 'page',
    content: 'Notas da reunião sobre metas e objetivos do primeiro trimestre',
    location: 'Trabalho › Reuniões',
    lastModified: new Date('2025-01-05'),
    icon: Calendar
  },
  {
    id: '4',
    title: 'Ana Lima',
    type: 'person',
    content: 'Designer UX/UI - ana.lima@empresa.com',
    location: 'Equipe',
    icon: Users
  },
  {
    id: '5',
    title: 'Base de Conhecimento',
    type: 'page',
    content: 'Documentação técnica e guias de processo',
    location: 'Educação',
    lastModified: new Date('2025-01-03'),
    icon: FileText
  },
  {
    id: '6',
    title: 'Receitas Favoritas',
    type: 'database',
    content: 'Coleção de receitas familiares e descobertas culinárias',
    location: 'Pessoal',
    lastModified: new Date('2025-01-01'),
    icon: FileText
  }
];

const quickActions = [
  { id: 'new-page', label: 'Nova página', icon: FileText },
  { id: 'new-database', label: 'Nova base de dados', icon: Database },
  { id: 'new-template', label: 'Usar template', icon: Hash }
];

export default function SearchDialog({ isOpen, onClose, onResultSelect }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (query.trim()) {
      // Simulate search with filtered mock results
      const filtered = mockResults.filter(result =>
        result.title.toLowerCase().includes(query.toLowerCase()) ||
        result.content?.toLowerCase().includes(query.toLowerCase()) ||
        result.location?.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
      setSelectedIndex(0);
    } else {
      setResults([]);
      setSelectedIndex(0);
    }
  }, [query]);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => 
        prev < results.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => prev > 0 ? prev - 1 : prev);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        onResultSelect(results[selectedIndex]);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const getTypeLabel = (type: SearchResult['type']) => {
    switch (type) {
      case 'page': return 'Página';
      case 'database': return 'Base de dados';
      case 'person': return 'Pessoa';
      case 'date': return 'Data';
      default: return '';
    }
  };

  const getTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'page': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'database': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'person': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'date': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-lg font-semibold">Busca Rápida</DialogTitle>
        </DialogHeader>
        
        <div className="px-6 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Buscar páginas, pessoas, bases de dados..."
              className="pl-10 text-base"
              autoFocus
              data-testid="search-input"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {/* Quick Actions (when no query) */}
          {!query.trim() && (
            <div className="px-6 pb-4">
              <p className="text-sm text-muted-foreground mb-3">Ações rápidas</p>
              <div className="space-y-1">
                {quickActions.map((action, index) => {
                  const IconComponent = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        console.log('Quick action:', action.id);
                        onClose();
                      }}
                      className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-muted text-left hover-elevate"
                      data-testid={`quick-action-${action.id}`}
                    >
                      <IconComponent className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{action.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Results */}
          {query.trim() && results.length > 0 && (
            <div className="px-6 pb-4">
              <p className="text-sm text-muted-foreground mb-3">
                {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
              </p>
              <div className="space-y-1">
                {results.map((result, index) => {
                  const IconComponent = result.icon;
                  const isSelected = index === selectedIndex;
                  
                  return (
                    <button
                      key={result.id}
                      onClick={() => {
                        onResultSelect(result);
                        onClose();
                      }}
                      className={`flex items-start gap-3 w-full p-3 rounded-lg text-left transition-colors hover-elevate ${
                        isSelected ? 'bg-accent' : 'hover:bg-muted'
                      }`}
                      data-testid={`search-result-${result.id}`}
                    >
                      <IconComponent className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-sm font-medium truncate">
                            {result.title}
                          </h4>
                          <Badge 
                            variant="outline" 
                            className={`text-xs px-1.5 py-0.5 ${getTypeColor(result.type)}`}
                          >
                            {getTypeLabel(result.type)}
                          </Badge>
                        </div>
                        
                        {result.content && (
                          <p className="text-xs text-muted-foreground mb-1 line-clamp-1">
                            {result.content}
                          </p>
                        )}
                        
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {result.location && (
                            <>
                              <span>{result.location}</span>
                              {result.lastModified && <span>•</span>}
                            </>
                          )}
                          {result.lastModified && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{formatDate(result.lastModified)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <ArrowRight className={`h-3 w-3 text-muted-foreground mt-1 transition-opacity ${
                        isSelected ? 'opacity-100' : 'opacity-0'
                      }`} />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* No Results */}
          {query.trim() && results.length === 0 && (
            <div className="px-6 py-8 text-center">
              <Search className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <h4 className="text-sm font-medium mb-1">Nenhum resultado encontrado</h4>
              <p className="text-xs text-muted-foreground">
                Tente usar palavras-chave diferentes ou criar uma nova página.
              </p>
            </div>
          )}
        </div>

        {/* Footer with shortcuts */}
        <div className="px-6 py-3 border-t border-border bg-muted/25">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">↑↓</kbd>
                navegar
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">Enter</kbd>
                selecionar
              </span>
            </div>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">Esc</kbd>
              fechar
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}