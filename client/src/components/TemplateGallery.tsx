import { useState } from "react";
import { 
  FileText, 
  Calendar, 
  Users, 
  BookOpen, 
  Target, 
  Briefcase,
  Home,
  Heart,
  Gamepad2,
  GraduationCap,
  Search,
  Star,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Template {
  id: string;
  title: string;
  description: string;
  category: 'personal' | 'work' | 'education' | 'creative';
  icon: any;
  tags: string[];
  featured?: boolean;
  popular?: boolean;
  preview?: string;
}

interface TemplateGalleryProps {
  onTemplateSelect: (templateId: string) => void;
  onClose: () => void;
}

const templates: Template[] = [
  {
    id: 'daily-planner',
    title: 'Planejador Diário',
    description: 'Organize suas tarefas diárias e mantenha o foco nos seus objetivos.',
    category: 'personal',
    icon: Calendar,
    tags: ['produtividade', 'organização'],
    featured: true,
    popular: true
  },
  {
    id: 'project-tracker',
    title: 'Acompanhamento de Projetos',
    description: 'Gerencie projetos com timeline, tarefas e colaboradores.',
    category: 'work',
    icon: Target,
    tags: ['projetos', 'equipe', 'gestão'],
    popular: true
  },
  {
    id: 'meeting-notes',
    title: 'Notas de Reunião',
    description: 'Template estruturado para capturar notas e ações de reuniões.',
    category: 'work',
    icon: Users,
    tags: ['reuniões', 'notas', 'ações']
  },
  {
    id: 'knowledge-base',
    title: 'Base de Conhecimento',
    description: 'Centralize informações importantes e crie uma wiki pessoal.',
    category: 'education',
    icon: BookOpen,
    tags: ['conhecimento', 'documentação', 'wiki'],
    featured: true
  },
  {
    id: 'habit-tracker',
    title: 'Rastreador de Hábitos',
    description: 'Acompanhe seus hábitos diários e visualize seu progresso.',
    category: 'personal',
    icon: Target,
    tags: ['hábitos', 'saúde', 'produtividade']
  },
  {
    id: 'company-wiki',
    title: 'Wiki da Empresa',
    description: 'Documente processos, políticas e informações da empresa.',
    category: 'work',
    icon: Briefcase,
    tags: ['empresa', 'processos', 'documentação'],
    popular: true
  },
  {
    id: 'recipe-collection',
    title: 'Coleção de Receitas',
    description: 'Organize suas receitas favoritas com ingredientes e instruções.',
    category: 'personal',
    icon: Heart,
    tags: ['receitas', 'culinária', 'família']
  },
  {
    id: 'study-planner',
    title: 'Planejador de Estudos',
    description: 'Organize seu cronograma de estudos e acompanhe o progresso.',
    category: 'education',
    icon: GraduationCap,
    tags: ['estudos', 'cronograma', 'educação'],
    featured: true
  },
  {
    id: 'game-collection',
    title: 'Coleção de Jogos',
    description: 'Catalogue seus jogos com avaliações e progresso.',
    category: 'creative',
    icon: Gamepad2,
    tags: ['jogos', 'entretenimento', 'coleção']
  },
  {
    id: 'home-management',
    title: 'Gestão Doméstica',
    description: 'Gerencie tarefas domésticas, compras e manutenção da casa.',
    category: 'personal',
    icon: Home,
    tags: ['casa', 'organização', 'família']
  }
];

const categories = [
  { id: 'all', label: 'Todos', icon: FileText },
  { id: 'personal', label: 'Pessoal', icon: Heart },
  { id: 'work', label: 'Trabalho', icon: Briefcase },
  { id: 'education', label: 'Educação', icon: GraduationCap },
  { id: 'creative', label: 'Criativo', icon: Gamepad2 }
];

export default function TemplateGallery({ onTemplateSelect, onClose }: TemplateGalleryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const featuredTemplates = filteredTemplates.filter(t => t.featured);
  const popularTemplates = filteredTemplates.filter(t => t.popular);

  const renderTemplateCard = (template: Template) => {
    const IconComponent = template.icon;
    
    return (
      <Card key={template.id} className="group cursor-pointer hover-elevate transition-all duration-200">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <IconComponent className="h-5 w-5 text-primary" />
              </div>
              <div className="flex gap-1">
                {template.featured && (
                  <Badge variant="secondary" className="text-xs">
                    <Star className="h-3 w-3 mr-1" />
                    Destaque
                  </Badge>
                )}
                {template.popular && (
                  <Badge variant="outline" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    Popular
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <CardTitle className="text-lg group-hover:text-primary transition-colors">
            {template.title}
          </CardTitle>
          <CardDescription className="text-sm">
            {template.description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-1">
            {template.tags.map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
        
        <CardFooter>
          <Button 
            onClick={() => onTemplateSelect(template.id)}
            className="w-full hover-elevate"
            data-testid={`select-template-${template.id}`}
          >
            Usar este template
          </Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-background border border-border rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">Galeria de Templates</h2>
              <p className="text-muted-foreground">Escolha um template para começar rapidamente</p>
            </div>
            <Button variant="ghost" onClick={onClose} data-testid="button-close-gallery">
              ✕
            </Button>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-template-search"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="p-6">
            {/* Category Tabs */}
            <TabsList className="grid w-full grid-cols-5">
              {categories.map(category => {
                const IconComponent = category.icon;
                return (
                  <TabsTrigger 
                    key={category.id} 
                    value={category.id}
                    className="flex items-center gap-2"
                    data-testid={`tab-${category.id}`}
                  >
                    <IconComponent className="h-4 w-4" />
                    <span className="hidden sm:inline">{category.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {/* Template Content */}
            <div className="mt-6">
              <TabsContent value="all" className="mt-0">
                <div className="space-y-6">
                  {/* Featured Templates */}
                  {featuredTemplates.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        Templates em Destaque
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {featuredTemplates.map(renderTemplateCard)}
                      </div>
                    </div>
                  )}

                  {/* Popular Templates */}
                  {popularTemplates.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <Clock className="h-5 w-5 text-primary" />
                        Templates Populares
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {popularTemplates.map(renderTemplateCard)}
                      </div>
                    </div>
                  )}

                  {/* All Templates */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Todos os Templates</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredTemplates.map(renderTemplateCard)}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {categories.slice(1).map(category => (
                <TabsContent key={category.id} value={category.id} className="mt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTemplates
                      .filter(t => t.category === category.id)
                      .map(renderTemplateCard)}
                  </div>
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </div>

        {/* Empty State */}
        {filteredTemplates.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum template encontrado</h3>
              <p className="text-muted-foreground">
                Tente ajustar sua busca ou categoria selecionada.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}