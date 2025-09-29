import NotionSidebar from '../NotionSidebar';

const mockPages = [
  {
    id: '1',
    title: 'Começando com o Notion',
    favorite: true,
    children: [
      { id: '1-1', title: 'Primeiro, o básico' },
      { id: '1-2', title: 'Como usar blocos' }
    ]
  },
  {
    id: '2',
    title: 'Projetos Pessoais',
    children: [
      { id: '2-1', title: 'Planejamento 2025' },
      { id: '2-2', title: 'Receitas Favoritas' },
      { id: '2-3', title: 'Lista de Leitura' }
    ]
  },
  {
    id: '3',
    title: 'Trabalho',
    favorite: true,
    children: [
      { id: '3-1', title: 'Reuniões' },
      { id: '3-2', title: 'Tarefas da Semana' }
    ]
  },
  {
    id: '4',
    title: 'Base de Conhecimento'
  }
];

export default function NotionSidebarExample() {
  return (
    <div style={{ width: '280px', height: '100vh' }}>
      <NotionSidebar 
        pages={mockPages}
        onPageSelect={(pageId) => console.log('Page selected:', pageId)}
        onNewPage={() => console.log('New page created')}
        onSearch={() => console.log('Search triggered')}
      />
    </div>
  );
}