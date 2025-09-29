import { useState, useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import NotionSidebar from "./NotionSidebar";
import BlockEditor, { Block } from "./BlockEditor";
import DatabaseView, { DatabaseProperty, DatabaseRow, DatabaseViewType } from "./DatabaseView";
import TemplateGallery from "./TemplateGallery";
import UserMenu from "./UserMenu";
import SearchDialog from "./SearchDialog";
import { Button } from "@/components/ui/button";
import { Search, Plus, Share, MoreHorizontal } from "lucide-react";

interface Page {
  id: string;
  title: string;
  icon?: string;
  children?: Page[];
  favorite?: boolean;
  type?: 'page' | 'database';
  blocks?: Block[];
  database?: {
    properties: DatabaseProperty[];
    rows: DatabaseRow[];
    views: Array<{
      id: string;
      name: string;
      type: DatabaseViewType;
      query: any;
      format: any;
    }>;
  };
}

const mockUser = {
  name: 'João Silva',
  email: 'joao.silva@exemplo.com'
};

const initialPages: Page[] = [
  {
    id: '1',
    title: 'Começando com o Notion',
    favorite: true,
    type: 'page',
    blocks: [
      {
        id: 'block-1',
        type: 'heading_1',
        content: { text: [{ content: 'Começando com o Notion', annotations: {} }] },
        children: []
      },
      {
        id: 'block-2',
        type: 'text',
        content: { text: [{ content: '👋 Bem-vindo ao Notion! Esta é uma página de exemplo.', annotations: {} }] },
        children: []
      },
      {
        id: 'block-3',
        type: 'heading_2',
        content: { text: [{ content: 'Primeiro, o básico:', annotations: {} }] },
        children: []
      },
      {
        id: 'block-4',
        type: 'bulleted_list',
        content: { text: [{ content: 'Clique em qualquer lugar e comece a digitar', annotations: {} }] },
        children: []
      },
      {
        id: 'block-5',
        type: 'bulleted_list',
        content: { text: [{ content: 'Digite / para ver tipos de conteúdo que você adicionar: títulos, vídeos, sub-páginas, etc.', annotations: {} }] },
        children: []
      },
      {
        id: 'block-6',
        type: 'quote',
        content: { text: [{ content: 'Selecione qualquer texto, e use o menu pop-up para estilizar sua escrita como você desejar.', annotations: {} }] },
        children: []
      }
    ],
    children: [
      { 
        id: '1-1', 
        title: 'Primeiro, o básico',
        type: 'page',
        blocks: [
          {
            id: 'block-basic-1',
            type: 'text',
            content: { text: [{ content: 'Esta é uma subpágina com informações básicas sobre o Notion.', annotations: {} }] },
            children: []
          }
        ]
      },
      { 
        id: '1-2', 
        title: 'Como usar blocos',
        type: 'page',
        blocks: [
          {
            id: 'block-blocks-1',
            type: 'heading_2',
            content: { text: [{ content: 'Trabalhando com Blocos', annotations: {} }] },
            children: []
          },
          {
            id: 'block-blocks-2',
            type: 'text',
            content: { text: [{ content: 'Tudo no Notion é um bloco. Texto, imagens, listas, bases de dados - tudo!', annotations: {} }] },
            children: []
          }
        ]
      }
    ]
  },
  {
    id: '2',
    title: 'Projetos Pessoais',
    children: [
      { 
        id: '2-1', 
        title: 'Planejamento 2025',
        type: 'page',
        blocks: [
          {
            id: 'block-plan-1',
            type: 'heading_1',
            content: { text: [{ content: 'Meus Objetivos para 2025', annotations: {} }] },
            children: []
          }
        ]
      },
      { 
        id: '2-2', 
        title: 'Receitas Favoritas',
        type: 'page',
        blocks: [
          {
            id: 'block-recipe-1',
            type: 'heading_1',
            content: { text: [{ content: 'Livro de Receitas', annotations: {} }] },
            children: []
          }
        ]
      },
      { 
        id: '2-3', 
        title: 'Lista de Leitura',
        type: 'database',
        database: {
          properties: [
            { id: 'title', name: 'Título', type: 'title' },
            { id: 'author', name: 'Autor', type: 'rich_text' },
            { id: 'status', name: 'Status', type: 'select', options: ['Não lido', 'Lendo', 'Concluído'] },
            { id: 'rating', name: 'Avaliação', type: 'number' }
          ],
          rows: [
            {
              id: 'book-1',
              properties: {
                title: 'O Poder do Hábito',
                author: 'Charles Duhigg',
                status: 'Concluído',
                rating: 5
              }
            },
            {
              id: 'book-2',
              properties: {
                title: 'Atomic Habits',
                author: 'James Clear',
                status: 'Lendo',
                rating: null
              }
            }
          ],
          views: [
            {
              id: 'default-view',
              name: 'Tabela',
              type: 'table',
              query: {},
              format: {}
            }
          ]
        }
      }
    ]
  },
  {
    id: '3',
    title: 'Trabalho',
    favorite: true,
    children: [
      { 
        id: '3-1', 
        title: 'Reuniões',
        type: 'page',
        blocks: [
          {
            id: 'block-meet-1',
            type: 'heading1',
            content: 'Notas de Reuniões'
          }
        ]
      },
      { 
        id: '3-2', 
        title: 'Tarefas da Semana',
        type: 'database',
        database: {
          properties: [
            { id: 'title', name: 'Tarefa', type: 'text' },
            { id: 'status', name: 'Status', type: 'select', options: ['A fazer', 'Em progresso', 'Concluído'] },
            { id: 'priority', name: 'Prioridade', type: 'select', options: ['Baixa', 'Média', 'Alta'] },
            { id: 'assignee', name: 'Responsável', type: 'person' },
            { id: 'due_date', name: 'Data limite', type: 'date' }
          ],
          rows: [
            {
              id: 'task-1',
              properties: {
                title: 'Revisar documentação',
                status: 'A fazer',
                priority: 'Média',
                assignee: 'João Silva'
              }
            },
            {
              id: 'task-2',
              properties: {
                title: 'Implementar nova feature',
                status: 'Em progresso',
                priority: 'Alta',
                assignee: 'Maria Santos'
              }
            }
          ],
          views: [
            {
              id: 'default-view',
              name: 'Board',
              type: 'board',
              query: {},
              format: {}
            }
          ]
        }
      }
    ]
  },
  {
    id: '4',
    title: 'Base de Conhecimento',
    type: 'page',
    blocks: [
      {
        id: 'block-kb-1',
        type: 'heading1',
        content: 'Centro de Conhecimento'
      },
      {
        id: 'block-kb-2',
        type: 'text',
        content: 'Documente tudo que é importante aqui.'
      }
    ]
  }
];

export default function NotionApp() {
  const [pages, setPages] = useState<Page[]>(initialPages);
  const [currentPageId, setCurrentPageId] = useState<string>('1');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [selectedBlockId, setSelectedBlockId] = useState<string>();

  const currentPage = findPageById(pages, currentPageId);

  function findPageById(pages: Page[], id: string): Page | undefined {
    for (const page of pages) {
      if (page.id === id) return page;
      if (page.children) {
        const found = findPageById(page.children, id);
        if (found) return found;
      }
    }
    return undefined;
  }

  const updatePageBlocks = (pageId: string, blocks: Block[]) => {
    setPages(prevPages => updatePageInTree(prevPages, pageId, { blocks }));
  };

  const updatePageData = (pageId: string, data: Partial<Page>) => {
    setPages(prevPages => updatePageInTree(prevPages, pageId, data));
  };

  function updatePageInTree(pages: Page[], pageId: string, updates: Partial<Page>): Page[] {
    return pages.map(page => {
      if (page.id === pageId) {
        return { ...page, ...updates };
      }
      if (page.children) {
        return {
          ...page,
          children: updatePageInTree(page.children, pageId, updates)
        };
      }
      return page;
    });
  }

  const handleNewPage = () => {
    const newPage: Page = {
      id: `page-${Date.now()}`,
      title: 'Nova Página',
      type: 'page',
      blocks: []
    };
    setPages([...pages, newPage]);
    setCurrentPageId(newPage.id);
  };

  const handleNewDatabase = () => {
    const newDatabase: Page = {
      id: `database-${Date.now()}`,
      title: 'Nova Base de Dados',
      type: 'database',
      blocks: [],
      database: {
        properties: [
          {
            id: 'title',
            name: 'Nome',
            type: 'title',
            options: {}
          }
        ],
        rows: [],
        views: [
          {
            id: 'default-view',
            name: 'Tabela',
            type: 'table',
            query: {},
            format: {}
          }
        ]
      }
    };
    setPages([...pages, newDatabase]);
    setCurrentPageId(newDatabase.id);
  };

  const handleTemplateSelect = (templateId: string) => {
    console.log('Template selected:', templateId);
    // Create page from template
    const newPage: Page = {
      id: `page-${Date.now()}`,
      title: `Página de ${templateId}`,
      type: 'page',
      blocks: [
        {
          id: 'template-block-1',
          type: 'heading1',
          content: `Página criada do template: ${templateId}`
        }
      ]
    };
    setPages([...pages, newPage]);
    setCurrentPageId(newPage.id);
    setShowTemplates(false);
  };

  const handleSearch = () => {
    setShowSearch(true);
  };

  const handleSearchResultSelect = (result: any) => {
    console.log('Search result selected:', result);
    // Navigate to the page if it exists
    const page = findPageById(pages, result.id);
    if (page) {
      setCurrentPageId(result.id);
    }
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (newTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', systemDark);
    }
  };

  const handleLogout = () => {
    console.log('User logged out');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const sidebarStyle = {
    "--sidebar-width": "280px",
    "--sidebar-width-icon": "60px",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background">
        <NotionSidebar
          pages={pages}
          onPageSelect={setCurrentPageId}
          onNewPage={handleNewPage}
          onNewDatabase={handleNewDatabase}
          onSearch={handleSearch}
        />
        
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Header */}
          <header className="flex items-center justify-between p-3 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              
              {currentPage && (
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📄</span>
                  <h1 className="text-lg font-semibold truncate max-w-md">
                    {currentPage.title}
                  </h1>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSearch}
                className="gap-2 hover-elevate"
                data-testid="button-header-search"
              >
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">Buscar</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-xs bg-muted border rounded">⌘K</kbd>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTemplates(true)}
                className="gap-2 hover-elevate"
                data-testid="button-templates"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Templates</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="gap-2 hover-elevate"
                data-testid="button-share"
              >
                <Share className="h-4 w-4" />
                <span className="hidden sm:inline">Compartilhar</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="hover-elevate"
                data-testid="button-more"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>

              <UserMenu
                user={mockUser}
                onThemeChange={handleThemeChange}
                onLogout={handleLogout}
                currentTheme={theme}
              />
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto bg-background">
            {currentPage ? (
              currentPage.type === 'database' ? (
                <div className="p-8">
                  <DatabaseView
                    title={currentPage.title}
                    properties={currentPage.database?.properties || []}
                    rows={currentPage.database?.rows || []}
                    viewType={currentPage.database?.views?.[0]?.type || 'table'}
                    onViewTypeChange={(viewType) => {
                      const updatedDatabase = {
                        ...currentPage.database,
                        views: currentPage.database?.views?.map(view => 
                          view.id === 'default-view' ? { ...view, type: viewType } : view
                        ) || [{ id: 'default-view', name: 'View', type: viewType, query: {}, format: {} }]
                      };
                      updatePageData(currentPageId, { database: updatedDatabase });
                    }}
                    onRowAdd={() => console.log('Add row')}
                    onRowEdit={(rowId) => console.log('Edit row:', rowId)}
                    onRowDelete={(rowId) => console.log('Delete row:', rowId)}
                    onPropertyAdd={(property) => {
                      console.log('Add property:', property);
                      const updatedDatabase = {
                        ...currentPage.database,
                        properties: [...(currentPage.database?.properties || []), property]
                      };
                      updatePageData(currentPageId, { database: updatedDatabase });
                    }}
                    onPropertyEdit={(propertyId, updates) => {
                      console.log('Edit property:', propertyId, updates);
                      const updatedDatabase = {
                        ...currentPage.database,
                        properties: currentPage.database?.properties?.map(prop => 
                          prop.id === propertyId ? { ...prop, ...updates } : prop
                        ) || []
                      };
                      updatePageData(currentPageId, { database: updatedDatabase });
                    }}
                    onPropertyDelete={(propertyId) => {
                      console.log('Delete property:', propertyId);
                      const updatedDatabase = {
                        ...currentPage.database,
                        properties: currentPage.database?.properties?.filter(prop => prop.id !== propertyId) || []
                      };
                      updatePageData(currentPageId, { database: updatedDatabase });
                    }}
                    onCellEdit={(rowId, propertyId, value) => {
                      console.log('Edit cell:', rowId, propertyId, value);
                      const updatedDatabase = {
                        ...currentPage.database,
                        rows: currentPage.database?.rows?.map(row => 
                          row.id === rowId 
                            ? { ...row, properties: { ...row.properties, [propertyId]: value } }
                            : row
                        ) || []
                      };
                      updatePageData(currentPageId, { database: updatedDatabase });
                    }}
                  />
                </div>
              ) : (
                <BlockEditor
                  blocks={currentPage.blocks || []}
                  onBlocksChange={(blocks) => updatePageBlocks(currentPageId, blocks)}
                  onBlockSelect={setSelectedBlockId}
                  selectedBlockId={selectedBlockId}
                />
              )
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <h2 className="text-xl font-semibold mb-2">Página não encontrada</h2>
                  <p className="text-muted-foreground mb-4">Selecione uma página na barra lateral ou crie uma nova.</p>
                  <Button onClick={handleNewPage} data-testid="button-create-page">
                    Criar nova página
                  </Button>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Modals */}
        {showTemplates && (
          <TemplateGallery
            onTemplateSelect={handleTemplateSelect}
            onClose={() => setShowTemplates(false)}
          />
        )}

        <SearchDialog
          isOpen={showSearch}
          onClose={() => setShowSearch(false)}
          onResultSelect={handleSearchResultSelect}
        />
      </div>
    </SidebarProvider>
  );
}