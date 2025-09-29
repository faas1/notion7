import { useState } from 'react';
import SearchDialog from '../SearchDialog';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export default function SearchDialogExample() {
  const [isOpen, setIsOpen] = useState(false);

  const handleResultSelect = (result: any) => {
    console.log('Result selected:', result);
    setIsOpen(false);
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-md mx-auto text-center">
        <h3 className="text-xl font-semibold mb-4">Search Dialog Demo</h3>
        <p className="text-muted-foreground mb-6">
          Click to open the search dialog and try searching for content
        </p>
        
        <Button 
          onClick={() => setIsOpen(true)} 
          className="gap-2"
          data-testid="button-open-search"
        >
          <Search className="h-4 w-4" />
          Abrir Busca
        </Button>

        <div className="mt-6 p-4 bg-muted rounded-lg text-left">
          <p className="text-sm font-medium mb-2">Dicas de busca:</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Digite "Notion" para ver páginas relacionadas</li>
            <li>• Digite "Ana" para encontrar pessoas</li>
            <li>• Digite "Tarefas" para encontrar databases</li>
            <li>• Use ↑↓ para navegar e Enter para selecionar</li>
          </ul>
        </div>

        <SearchDialog 
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onResultSelect={handleResultSelect}
        />
      </div>
    </div>
  );
}