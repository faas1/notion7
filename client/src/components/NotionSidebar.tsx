import { useState } from "react";
import { 
  ChevronDown, 
  ChevronRight,
  FileText,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  Home,
  Calendar,
  Users,
  Archive,
  Database,
  Table
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Page {
  id: string;
  title: string;
  icon?: string;
  children?: Page[];
  favorite?: boolean;
  type?: 'page' | 'database';
}

interface NotionSidebarProps {
  pages: Page[];
  onPageSelect: (pageId: string) => void;
  onNewPage: () => void;
  onNewDatabase: () => void;
  onSearch: () => void;
}

export default function NotionSidebar({ pages, onPageSelect, onNewPage, onNewDatabase, onSearch }: NotionSidebarProps) {
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");

  const toggleExpanded = (pageId: string) => {
    setExpandedPages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(pageId)) {
        newSet.delete(pageId);
      } else {
        newSet.add(pageId);
      }
      return newSet;
    });
  };

  const renderPage = (page: Page, level: number = 0) => {
    const hasChildren = page.children && page.children.length > 0;
    const isExpanded = expandedPages.has(page.id);

    return (
      <div key={page.id}>
        <SidebarMenuItem>
          <SidebarMenuButton 
            asChild
            className={`w-full justify-start hover-elevate`}
            style={{ paddingLeft: `${level * 12 + 8}px` }}
          >
            <button 
              onClick={() => onPageSelect(page.id)}
              className="flex items-center gap-2 w-full"
              data-testid={`page-${page.id}`}
            >
              {hasChildren && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpanded(page.id);
                  }}
                  className="p-0.5 hover:bg-gray-200 rounded"
                  data-testid={`toggle-${page.id}`}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-3 w-3" />
                  ) : (
                    <ChevronRight className="h-3 w-3" />
                  )}
                </button>
              )}
              {page.type === 'database' ? (
                <Database className="h-4 w-4 text-muted-foreground" />
              ) : (
                <FileText className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="flex-1 text-left text-sm truncate">
                {page.title}
              </span>
              {page.favorite && (
                <Star className="h-3 w-3 text-yellow-500 fill-current" />
              )}
            </button>
          </SidebarMenuButton>
        </SidebarMenuItem>
        
        {hasChildren && isExpanded && page.children && (
          <div>
            {page.children.map(child => renderPage(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const quickActions = [
    { icon: Home, label: "Início", action: () => console.log("Home clicked") },
    { icon: Calendar, label: "Calendário", action: () => console.log("Calendar clicked") },
    { icon: Users, label: "Equipe", action: () => console.log("Team clicked") },
    { icon: Archive, label: "Arquivo", action: () => console.log("Archive clicked") }
  ];

  const favoritePages = pages.filter(p => p.favorite);

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 bg-primary rounded-sm flex items-center justify-center">
            <span className="text-white text-xs font-bold">N</span>
          </div>
          <span className="font-semibold text-foreground">Espaço de trabalho</span>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onSearch();
              }
            }}
            className="pl-9 border-0 bg-muted text-sm"
            data-testid="input-search"
          />
        </div>
      </SidebarHeader>
      
      <SidebarContent className="px-2">
        {/* Quick Actions */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {quickActions.map((action, index) => (
                <SidebarMenuItem key={index}>
                  <SidebarMenuButton asChild>
                    <button
                      onClick={action.action}
                      className="flex items-center gap-2 w-full hover-elevate"
                      data-testid={`action-${action.label.toLowerCase()}`}
                    >
                      <action.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{action.label}</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Favorites */}
        {favoritePages.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs text-muted-foreground">
              Favoritos
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {favoritePages.map(page => renderPage(page))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* All Pages */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2 py-1">
            <SidebarGroupLabel className="text-xs text-muted-foreground">
              Páginas
            </SidebarGroupLabel>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  size="sm" 
                  variant="ghost"
                  className="h-6 w-6 p-0 hover-elevate"
                  data-testid="button-new-page"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={onNewPage} className="gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Nova Página</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onNewDatabase} className="gap-2">
                  <Database className="h-4 w-4" />
                  <span>Nova Base de Dados</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {pages.map(page => renderPage(page))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Templates */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs text-muted-foreground">
            Templates
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <button 
                    className="flex items-center gap-2 w-full hover-elevate text-sm"
                    onClick={() => console.log('Templates clicked')}
                    data-testid="button-templates"
                  >
                    <Plus className="h-4 w-4 text-muted-foreground" />
                    <span>Ver todos os templates</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Settings */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <button 
                    className="flex items-center gap-2 w-full hover-elevate text-sm"
                    onClick={() => console.log('Settings clicked')}
                    data-testid="button-settings"
                  >
                    <Settings className="h-4 w-4 text-muted-foreground" />
                    <span>Configurações</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <button 
                    className="flex items-center gap-2 w-full hover-elevate text-sm"
                    onClick={() => console.log('Trash clicked')}
                    data-testid="button-trash"
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                    <span>Lixeira</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}