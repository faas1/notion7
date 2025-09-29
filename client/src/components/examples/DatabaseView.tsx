import { useState } from 'react';
import DatabaseView, { DatabaseProperty, DatabaseRow, DatabaseViewType } from '../DatabaseView';

const mockProperties: DatabaseProperty[] = [
  { id: 'title', name: 'Nome', type: 'text' },
  { id: 'status', name: 'Status', type: 'select', options: ['A fazer', 'Em progresso', 'Concluído'] },
  { id: 'priority', name: 'Prioridade', type: 'select', options: ['Baixa', 'Média', 'Alta'] },
  { id: 'assignee', name: 'Responsável', type: 'person' },
  { id: 'due_date', name: 'Data limite', type: 'date' },
  { id: 'tags', name: 'Tags', type: 'multiselect', options: ['Frontend', 'Backend', 'Design', 'Bug', 'Feature'] },
];

const mockRows: DatabaseRow[] = [
  {
    id: '1',
    properties: {
      title: 'Implementar autenticação de usuário',
      status: 'Em progresso',
      priority: 'Alta',
      assignee: 'João Silva',
      due_date: '2025-01-15',
      tags: ['Backend', 'Feature']
    }
  },
  {
    id: '2',
    properties: {
      title: 'Corrigir layout responsivo',
      status: 'A fazer',
      priority: 'Média',
      assignee: 'Maria Santos',
      due_date: '2025-01-20',
      tags: ['Frontend', 'Bug']
    }
  },
  {
    id: '3',
    properties: {
      title: 'Criar documentação da API',
      status: 'Concluído',
      priority: 'Baixa',
      assignee: 'Pedro Costa',
      due_date: '2025-01-10',
      tags: ['Backend']
    }
  },
  {
    id: '4',
    properties: {
      title: 'Redesenhar página inicial',
      status: 'A fazer',
      priority: 'Alta',
      assignee: 'Ana Lima',
      due_date: '2025-01-25',
      tags: ['Frontend', 'Design']
    }
  },
  {
    id: '5',
    properties: {
      title: 'Otimizar performance do banco',
      status: 'Em progresso',
      priority: 'Alta',
      assignee: 'Carlos Ferreira',
      due_date: '2025-01-18',
      tags: ['Backend', 'Feature']
    }
  }
];

export default function DatabaseViewExample() {
  const [viewType, setViewType] = useState<DatabaseViewType>('table');
  const [rows, setRows] = useState<DatabaseRow[]>(mockRows);

  const handleRowAdd = () => {
    console.log('Adding new row');
    const newRow: DatabaseRow = {
      id: Date.now().toString(),
      properties: {
        title: 'Nova tarefa',
        status: 'A fazer',
        priority: 'Média'
      }
    };
    setRows([...rows, newRow]);
  };

  const handleRowEdit = (rowId: string) => {
    console.log('Editing row:', rowId);
  };

  const handleRowDelete = (rowId: string) => {
    console.log('Deleting row:', rowId);
    setRows(rows.filter(row => row.id !== rowId));
  };

  const handlePropertyAdd = () => {
    console.log('Adding new property');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <DatabaseView 
        title="Gerenciamento de Tarefas"
        properties={mockProperties}
        rows={rows}
        viewType={viewType}
        onViewTypeChange={setViewType}
        onRowAdd={handleRowAdd}
        onRowEdit={handleRowEdit}
        onRowDelete={handleRowDelete}
        onPropertyAdd={handlePropertyAdd}
      />
    </div>
  );
}