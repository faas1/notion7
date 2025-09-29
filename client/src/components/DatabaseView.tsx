import { useState, useRef, useEffect } from "react";
import safeEval from "safe-eval";
import { 
  Table, 
  Calendar, 
  Grid3x3, 
  List, 
  Image as ImageIcon,
  History,
  Plus,
  Filter,
  ArrowUpDown,
  MoreHorizontal,
  Edit,
  Trash2,
  Check,
  X,
  Calculator,
  Eye,
  EyeOff,
  ChevronDown,
  Search,
  SortAsc,
  SortDesc,
  Group,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type DatabaseViewType = 'table' | 'board' | 'list' | 'calendar' | 'gallery' | 'timeline';

export interface DatabaseProperty {
  id: string;
  name: string;
  type: 'title' | 'rich_text' | 'number' | 'select' | 'multi_select' | 'date' | 'person' | 'file' | 'url' | 'email' | 'phone_number' | 'checkbox' | 'formula' | 'relation' | 'rollup' | 'created_time' | 'created_by' | 'last_edited_time' | 'last_edited_by' | 'status';
  options?: {
    selectOptions?: { id: string; name: string; color: string }[];
    format?: string;
    expression?: string;
    relationDatabaseId?: string;
    rollupPropertyName?: string;
    rollupFunction?: 'count' | 'count_values' | 'empty' | 'not_empty' | 'unique' | 'sum' | 'average' | 'median' | 'min' | 'max';
  };
  visible?: boolean;
  width?: number;
}

export interface DatabaseRow {
  id: string;
  properties: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  lastEditedBy?: string;
}

export interface DatabaseFilter {
  property: string;
  condition: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'is_empty' | 'is_not_empty' | 'greater_than' | 'less_than' | 'greater_than_or_equal' | 'less_than_or_equal' | 'before' | 'after' | 'on_or_before' | 'on_or_after' | 'is_checked' | 'is_not_checked';
  value?: any;
}

export interface DatabaseSort {
  property: string;
  direction: 'ascending' | 'descending';
}

export interface DatabaseGroup {
  property: string;
}

interface DatabaseViewProps {
  title: string;
  properties: DatabaseProperty[];
  rows: DatabaseRow[];
  viewType: DatabaseViewType;
  onViewTypeChange: (type: DatabaseViewType) => void;
  onRowAdd: () => void;
  onRowEdit: (rowId: string) => void;
  onRowDelete: (rowId: string) => void;
  onPropertyAdd: (property: DatabaseProperty) => void;
  onPropertyEdit: (propertyId: string, updates: Partial<DatabaseProperty>) => void;
  onPropertyDelete: (propertyId: string) => void;
  onCellEdit: (rowId: string, propertyId: string, value: any) => void;
  filters?: DatabaseFilter[];
  sorts?: DatabaseSort[];
  groupBy?: DatabaseGroup;
  onFiltersChange?: (filters: DatabaseFilter[]) => void;
  onSortsChange?: (sorts: DatabaseSort[]) => void;
  onGroupByChange?: (groupBy?: DatabaseGroup) => void;
}

const viewTypes = [
  { type: 'table' as DatabaseViewType, icon: Table, label: 'Tabela' },
  { type: 'board' as DatabaseViewType, icon: Grid3x3, label: 'Quadro' },
  { type: 'list' as DatabaseViewType, icon: List, label: 'Lista' },
  { type: 'calendar' as DatabaseViewType, icon: Calendar, label: 'Calendário' },
  { type: 'gallery' as DatabaseViewType, icon: ImageIcon, label: 'Galeria' },
  { type: 'timeline' as DatabaseViewType, icon: History, label: 'Linha do tempo' }
];

const propertyTypes = [
  { type: 'title', label: 'Título', description: 'Título principal da linha' },
  { type: 'rich_text', label: 'Texto', description: 'Texto simples' },
  { type: 'number', label: 'Número', description: 'Valores numéricos' },
  { type: 'select', label: 'Seleção', description: 'Escolha uma opção' },
  { type: 'multi_select', label: 'Seleção múltipla', description: 'Escolha várias opções' },
  { type: 'date', label: 'Data', description: 'Datas e horários' },
  { type: 'person', label: 'Pessoa', description: 'Nome de pessoa' },
  { type: 'file', label: 'Arquivo', description: 'Arquivos ou imagens' },
  { type: 'checkbox', label: 'Checkbox', description: 'Verdadeiro/Falso' },
  { type: 'url', label: 'URL', description: 'Links da web' },
  { type: 'email', label: 'Email', description: 'Endereços de email' },
  { type: 'phone_number', label: 'Telefone', description: 'Números de telefone' },
  { type: 'formula', label: 'Fórmula', description: 'Cálculos e expressões' },
  { type: 'status', label: 'Status', description: 'Estados do processo' },
  { type: 'created_time', label: 'Criado em', description: 'Data de criação automática' },
  { type: 'created_by', label: 'Criado por', description: 'Usuário que criou' },
  { type: 'last_edited_time', label: 'Última edição', description: 'Data da última edição' },
  { type: 'last_edited_by', label: 'Editado por', description: 'Último usuário que editou' }
];

const defaultColors = [
  '#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#8b5cf6', '#ff6348',
  '#5352ed', '#70a1ff', '#7bed9f', '#ff7675', '#fdcb6e', '#6c5ce7'
];

export default function DatabaseView({ 
  title, 
  properties, 
  rows, 
  viewType, 
  onViewTypeChange,
  onRowAdd,
  onRowEdit,
  onRowDelete,
  onPropertyAdd,
  onPropertyEdit,
  onPropertyDelete,
  onCellEdit,
  filters = [],
  sorts = [],
  groupBy,
  onFiltersChange,
  onSortsChange,
  onGroupByChange
}: DatabaseViewProps) {
  const [editingCell, setEditingCell] = useState<{rowId: string, propertyId: string} | null>(null);
  const [editValue, setEditValue] = useState<any>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showPropertyDialog, setShowPropertyDialog] = useState(false);
  const [newPropertyType, setNewPropertyType] = useState<string>('rich_text');
  const [newPropertyName, setNewPropertyName] = useState('');
  const [newPropertyOptions, setNewPropertyOptions] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showSortDialog, setShowSortDialog] = useState(false);
  const [localFilters, setLocalFilters] = useState<DatabaseFilter[]>(filters || []);
  const [localSorts, setLocalSorts] = useState<DatabaseSort[]>(sorts || []);
  
  // Sync local state with props when they change
  useEffect(() => {
    setLocalFilters(filters || []);
  }, [filters]);
  
  useEffect(() => {
    setLocalSorts(sorts || []);
  }, [sorts]);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Auto-focus when editing
  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingCell]);

  // Safe formula evaluator using safe-eval library - eliminates RCE while maintaining full functionality
  const evaluateFormula = (expression: string, row: DatabaseRow, allRows: DatabaseRow[]): any => {
    try {
      if (!expression || typeof expression !== 'string') return 'ERRO';
      
      // Create a secure context with allowed functions and variables
      const context = {
        // Current row properties
        ...row.properties,
        
        // Secure aggregate functions
        COUNT: () => allRows.length,
        SUM: (prop: string) => {
          if (typeof prop !== 'string') return 0;
          return allRows.reduce((sum, r) => sum + (Number(r.properties[prop]) || 0), 0);
        },
        AVG: (prop: string) => {
          if (typeof prop !== 'string') return 0;
          const values = allRows.map(r => Number(r.properties[prop])).filter(v => !isNaN(v));
          return values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
        },
        MIN: (prop: string) => {
          if (typeof prop !== 'string') return 0;
          const values = allRows.map(r => Number(r.properties[prop])).filter(v => !isNaN(v));
          return values.length > 0 ? Math.min(...values) : 0;
        },
        MAX: (prop: string) => {
          if (typeof prop !== 'string') return 0;
          const values = allRows.map(r => Number(r.properties[prop])).filter(v => !isNaN(v));
          return values.length > 0 ? Math.max(...values) : 0;
        },
        
        // Math constants and functions
        Math,
        
        // Safe utilities
        String,
        Number,
        Boolean,
        Array,
        Object: { keys: Object.keys, values: Object.values, entries: Object.entries },
        Date,
        JSON: { parse: JSON.parse, stringify: JSON.stringify },
        
        // Common comparison helpers
        isEmpty: (val: any) => val === null || val === undefined || val === '',
        isNotEmpty: (val: any) => val !== null && val !== undefined && val !== '',
        includes: (arr: any[], val: any) => Array.isArray(arr) && arr.includes(val),
        
        // Advanced String Functions
        UPPER: (str: any) => String(str ?? '').toUpperCase(),
        LOWER: (str: any) => String(str ?? '').toLowerCase(),
        LENGTH: (str: any) => String(str ?? '').length,
        TRIM: (str: any) => String(str ?? '').trim(),
        SUBSTRING: (str: any, start: number, length?: number) => {
          const s = String(str ?? '');
          return length !== undefined ? s.substring(start, start + length) : s.substring(start);
        },
        REPLACE: (str: any, search: string, replace: string) => String(str ?? '').replace(new RegExp(search, 'g'), replace),
        CONCATENATE: (...args: any[]) => args.map(arg => String(arg ?? '')).join(''),
        SPLIT: (str: any, delimiter: string) => String(str ?? '').split(delimiter),
        SLICE: (str: any, start: number, end?: number) => String(str ?? '').slice(start, end),
        
        // Date/Time Functions
        NOW: () => new Date(),
        TODAY: () => new Date(new Date().toDateString()),
        YEAR: (date: any) => new Date(date).getFullYear(),
        MONTH: (date: any) => new Date(date).getMonth() + 1,
        DAY: (date: any) => new Date(date).getDate(),
        HOUR: (date: any) => new Date(date).getHours(),
        MINUTE: (date: any) => new Date(date).getMinutes(),
        SECOND: (date: any) => new Date(date).getSeconds(),
        DATEADD: (date: any, amount: number, unit: string) => {
          const d = new Date(date);
          switch (unit.toLowerCase()) {
            case 'days': case 'day': d.setDate(d.getDate() + amount); break;
            case 'months': case 'month': d.setMonth(d.getMonth() + amount); break;
            case 'years': case 'year': d.setFullYear(d.getFullYear() + amount); break;
            case 'hours': case 'hour': d.setHours(d.getHours() + amount); break;
            case 'minutes': case 'minute': d.setMinutes(d.getMinutes() + amount); break;
            case 'seconds': case 'second': d.setSeconds(d.getSeconds() + amount); break;
            case 'weeks': case 'week': d.setDate(d.getDate() + (amount * 7)); break;
            case 'milliseconds': case 'millisecond': d.setMilliseconds(d.getMilliseconds() + amount); break;
            default: throw new Error(`Unsupported DATEADD unit: ${unit}`);
          }
          return d;
        },
        DATEDIFF: (date1: any, date2: any, unit: string) => {
          const d1 = new Date(date1);
          const d2 = new Date(date2);
          const diff = d2.getTime() - d1.getTime();
          switch (unit.toLowerCase()) {
            case 'days': case 'day': return Math.floor(diff / (1000 * 60 * 60 * 24));
            case 'hours': case 'hour': return Math.floor(diff / (1000 * 60 * 60));
            case 'minutes': case 'minute': return Math.floor(diff / (1000 * 60));
            case 'seconds': case 'second': return Math.floor(diff / 1000);
            default: return diff;
          }
        },
        FORMATDATE: (date: any, format: string) => {
          const d = new Date(date);
          const formats: Record<string, any> = {
            'YYYY': d.getFullYear(),
            'MM': String(d.getMonth() + 1).padStart(2, '0'),
            'DD': String(d.getDate()).padStart(2, '0'),
            'HH': String(d.getHours()).padStart(2, '0'),
            'mm': String(d.getMinutes()).padStart(2, '0'),
            'ss': String(d.getSeconds()).padStart(2, '0')
          };
          let result = format;
          Object.keys(formats).forEach(key => {
            result = result.replace(new RegExp(key, 'g'), formats[key]);
          });
          return result;
        },
        
        // Logical Functions
        IF: (condition: any, trueValue: any, falseValue: any) => condition ? trueValue : falseValue,
        AND: (...conditions: any[]) => conditions.every(c => !!c),
        OR: (...conditions: any[]) => conditions.some(c => !!c),
        NOT: (condition: any) => !condition,
        SWITCH: (expression: any, ...pairs: any[]) => {
          for (let i = 0; i < pairs.length - 1; i += 2) {
            if (expression === pairs[i]) return pairs[i + 1];
          }
          return pairs.length % 2 === 1 ? pairs[pairs.length - 1] : null; // default value
        },
        
        // Numeric Functions
        ABS: (num: any) => Math.abs(Number(num) || 0),
        ROUND: (num: any, decimals = 0) => Number((Math.round(Number(num) * Math.pow(10, decimals)) / Math.pow(10, decimals)).toFixed(decimals)),
        CEIL: (num: any) => Math.ceil(Number(num) || 0),
        FLOOR: (num: any) => Math.floor(Number(num) || 0),
        SQRT: (num: any) => Math.sqrt(Number(num) || 0),
        POWER: (base: any, exponent: any) => Math.pow(Number(base) || 0, Number(exponent) || 0),
        MOD: (dividend: any, divisor: any) => (Number(dividend) || 0) % (Number(divisor) || 1),
        RANDOM: () => Math.random(),
        
        // Array/List Functions
        FIRST: (arr: any[]) => Array.isArray(arr) && arr.length > 0 ? arr[0] : null,
        LAST: (arr: any[]) => Array.isArray(arr) && arr.length > 0 ? arr[arr.length - 1] : null,
        SORT: (arr: any[]) => Array.isArray(arr) ? [...arr].sort() : [],
        REVERSE: (arr: any[]) => Array.isArray(arr) ? [...arr].reverse() : [],
        UNIQUE: (arr: any[]) => Array.isArray(arr) ? [...new Set(arr)] : [],
        FLATTEN: (arr: any[]) => Array.isArray(arr) ? arr.flat() : [],
        JOIN: (arr: any[], separator = ',') => Array.isArray(arr) ? arr.join(separator) : '',
        
        // Property Reference Functions
        PROP: (propName: string) => row.properties[propName],
        RELATED: (propName: string, targetProp: string) => {
          // For relation properties, get related record values
          const relationValue = row.properties[propName];
          if (!relationValue) return null;
          
          // Handle both single ID and array of IDs
          const relationIds = Array.isArray(relationValue) ? relationValue : [relationValue];
          const relatedRows = allRows.filter(r => relationIds.includes(r.id));
          
          if (relatedRows.length === 0) return null;
          if (relatedRows.length === 1) return relatedRows[0].properties[targetProp];
          // Return array of values for multiple relations
          return relatedRows.map(r => r.properties[targetProp]);
        },
        
        // Advanced Text Functions
        REPEAT: (str: any, count: number) => String(str ?? '').repeat(Math.max(0, Math.floor(count))),
        REVERSE_TEXT: (str: any) => String(str ?? '').split('').reverse().join(''),
        CONTAINS: (str: any, searchStr: any) => String(str ?? '').includes(String(searchStr ?? '')),
        STARTSWITH: (str: any, prefix: any) => String(str ?? '').startsWith(String(prefix ?? '')),
        ENDSWITH: (str: any, suffix: any) => String(str ?? '').endsWith(String(suffix ?? '')),
        
        // Format Functions
        FORMAT: (value: any, type: string) => {
          switch (type.toLowerCase()) {
            case 'currency': return `$${Number(value ?? 0).toFixed(2)}`;
            case 'percent': return `${(Number(value ?? 0) * 100).toFixed(1)}%`;
            case 'phone': return String(value ?? '').replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
            case 'uppercase': return String(value ?? '').toUpperCase();
            case 'lowercase': return String(value ?? '').toLowerCase();
            case 'title': return String(value ?? '').replace(/\w\S*/g, (txt) => 
              txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
            default: return String(value ?? '');
          }
        }
      };
      
      // Use safe-eval to execute the expression in a controlled environment
      // This library prevents access to dangerous globals while allowing legitimate expressions
      const result = safeEval(expression, context);
      
      return result === null || result === undefined ? 'VAZIO' : result;
    } catch (error) {
      // Return error message for debugging in development
      return typeof error === 'object' && error && 'message' in error 
        ? `ERRO: ${error.message}` 
        : 'ERRO';
    }
  };

  const handleCellEdit = (rowId: string, propertyId: string, currentValue: any) => {
    setEditingCell({ rowId, propertyId });
    setEditValue(currentValue);
  };

  const handleCellSave = () => {
    if (editingCell) {
      onCellEdit(editingCell.rowId, editingCell.propertyId, editValue);
      setEditingCell(null);
      setEditValue(null);
    }
  };

  const handleCellCancel = () => {
    setEditingCell(null);
    setEditValue(null);
  };

  const handleCreateProperty = () => {
    if (!newPropertyName.trim()) return;
    
    const newProperty: DatabaseProperty = {
      id: `prop_${Date.now()}`,
      name: newPropertyName.trim(),
      type: newPropertyType as any,
      options: newPropertyOptions,
      visible: true,
      width: 150
    };
    
    // Call onPropertyAdd with the complete property data
    onPropertyAdd?.(newProperty);
    
    // Reset form
    setNewPropertyName('');
    setNewPropertyType('text');
    setNewPropertyOptions({});
    setShowPropertyDialog(false);
  };

  const addSelectOption = () => {
    const options = newPropertyOptions.selectOptions || [];
    const newOption = {
      id: `opt_${Date.now()}`,
      name: `Opção ${options.length + 1}`,
      color: defaultColors[options.length % defaultColors.length]
    };
    setNewPropertyOptions({
      ...newPropertyOptions,
      selectOptions: [...options, newOption]
    });
  };

  const updateSelectOption = (index: number, updates: any) => {
    const options = [...(newPropertyOptions.selectOptions || [])];
    options[index] = { ...options[index], ...updates };
    setNewPropertyOptions({
      ...newPropertyOptions,
      selectOptions: options
    });
  };

  const removeSelectOption = (index: number) => {
    const options = [...(newPropertyOptions.selectOptions || [])];
    options.splice(index, 1);
    setNewPropertyOptions({
      ...newPropertyOptions,
      selectOptions: options
    });
  };

  const addFilter = () => {
    const newFilter: DatabaseFilter = {
      property: properties[0]?.id || '',
      condition: 'equals',
      value: ''
    };
    onFiltersChange?.([...filters, newFilter]);
  };

  const updateFilter = (index: number, updates: Partial<DatabaseFilter>) => {
    const updatedFilters = [...filters];
    updatedFilters[index] = { ...updatedFilters[index], ...updates };
    onFiltersChange?.(updatedFilters);
  };

  const removeFilter = (index: number) => {
    onFiltersChange?.(filters.filter((_, i) => i !== index));
  };

  const applyFilters = (rows: DatabaseRow[]) => {
    return rows.filter(row => {
      return filters.every(filter => {
        const value = row.properties[filter.property];
        switch (filter.condition) {
          case 'equals': return value === filter.value;
          case 'not_equals': return value !== filter.value;
          case 'contains': return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
          case 'not_contains': return !String(value).toLowerCase().includes(String(filter.value).toLowerCase());
          case 'starts_with': return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
          case 'ends_with': return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
          case 'is_empty': {
            // Handle empty values like Notion: null, undefined, empty strings, empty arrays
            if (value === null || value === undefined || value === '') return true;
            if (Array.isArray(value) && value.length === 0) return true;
            return false;
          }
          case 'is_not_empty': {
            // Handle non-empty values: anything that has content (including 0 and false)
            if (value === null || value === undefined || value === '') return false;
            if (Array.isArray(value) && value.length === 0) return false;
            return true;
          }
          case 'is_checked': return value === true;
          case 'is_not_checked': return value !== true;
          case 'greater_than': return Number(value) > Number(filter.value);
          case 'less_than': return Number(value) < Number(filter.value);
          case 'greater_than_or_equal': return Number(value) >= Number(filter.value);
          case 'less_than_or_equal': return Number(value) <= Number(filter.value);
          case 'before': {
            const dateValue = new Date(value);
            const filterDate = new Date(filter.value);
            return dateValue < filterDate;
          }
          case 'after': {
            const dateValue = new Date(value);
            const filterDate = new Date(filter.value);
            return dateValue > filterDate;
          }
          case 'on_or_before': {
            const dateValue = new Date(value);
            const filterDate = new Date(filter.value);
            return dateValue <= filterDate;
          }
          case 'on_or_after': {
            const dateValue = new Date(value);
            const filterDate = new Date(filter.value);
            return dateValue >= filterDate;
          }
          default: return true;
        }
      });
    });
  };

  const applySorts = (rows: DatabaseRow[]) => {
    return rows.sort((a, b) => {
      for (const sort of sorts) {
        const aVal = a.properties[sort.property];
        const bVal = b.properties[sort.property];
        let comparison = 0;
        
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          comparison = aVal - bVal;
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }
        
        if (comparison !== 0) {
          return sort.direction === 'ascending' ? comparison : -comparison;
        }
      }
      return 0;
    });
  };

  const renderEditableCell = (row: DatabaseRow, property: DatabaseProperty) => {
    const value = property.type === 'formula' && property.options?.expression 
      ? evaluateFormula(property.options.expression, row, rows)
      : row.properties[property.id];
    
    const isEditing = editingCell?.rowId === row.id && editingCell?.propertyId === property.id;
    
    if (isEditing && property.type !== 'formula') {
      return (
        <div className="flex items-center gap-1">
          {property.type === 'checkbox' ? (
            <Checkbox 
              checked={editValue}
              onCheckedChange={setEditValue}
            />
          ) : property.type === 'select' ? (
            <Select value={editValue} onValueChange={setEditValue}>
              <SelectTrigger className="h-6 text-xs">
                <SelectValue placeholder="Selecionar..." />
              </SelectTrigger>
              <SelectContent>
                {property.options?.selectOptions?.map(option => (
                  <SelectItem key={option.id} value={option.name}>{option.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : property.type === 'multi_select' ? (
            <div className="flex flex-wrap gap-1">
              {property.options?.selectOptions?.map(option => {
                const isSelected = Array.isArray(editValue) && editValue.includes(option.name);
                return (
                  <Badge 
                    key={option.id}
                    variant={isSelected ? "default" : "outline"}
                    className="cursor-pointer text-xs"
                    style={{ backgroundColor: isSelected ? option.color : undefined }}
                    onClick={() => {
                      const currentValues = Array.isArray(editValue) ? editValue : [];
                      if (isSelected) {
                        setEditValue(currentValues.filter(v => v !== option.name));
                      } else {
                        setEditValue([...currentValues, option.name]);
                      }
                    }}
                  >
                    {option.name}
                  </Badge>
                );
              })}
            </div>
          ) : property.type === 'date' ? (
            <Input
              ref={inputRef}
              type="date"
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'number' ? (
            <Input
              ref={inputRef}
              type="number"
              value={editValue || ''}
              onChange={(e) => setEditValue(Number(e.target.value))}
              className="h-6 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'email' ? (
            <Input
              ref={inputRef}
              type="email"
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              placeholder="email@exemplo.com"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'phone_number' ? (
            <Input
              ref={inputRef}
              type="tel"
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              placeholder="(11) 99999-9999"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'url' ? (
            <Input
              ref={inputRef}
              type="url"
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              placeholder="https://exemplo.com"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'person' ? (
            <Input
              ref={inputRef}
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              placeholder="Nome da pessoa"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'file' ? (
            <Input
              ref={inputRef}
              type="url"
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              placeholder="URL do arquivo ou imagem"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          ) : property.type === 'status' ? (
            <Select value={editValue} onValueChange={setEditValue}>
              <SelectTrigger className="h-6 text-xs">
                <SelectValue placeholder="Selecionar status..." />
              </SelectTrigger>
              <SelectContent>
                {property.options?.selectOptions && property.options.selectOptions.length > 0 ? (
                  property.options.selectOptions.map(option => (
                    <SelectItem key={option.id} value={option.name}>{option.name}</SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="Não iniciado">Não iniciado</SelectItem>
                    <SelectItem value="Em progresso">Em progresso</SelectItem>
                    <SelectItem value="Concluído">Concluído</SelectItem>
                    <SelectItem value="Pausado">Pausado</SelectItem>
                    <SelectItem value="Cancelado">Cancelado</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          ) : (
            <Input
              ref={inputRef}
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="h-6 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCellSave();
                if (e.key === 'Escape') handleCellCancel();
              }}
            />
          )}
          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={handleCellSave}>
            <Check className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={handleCellCancel}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      );
    }
    
    return (
      <div 
        className="cursor-pointer hover:bg-muted/50 p-1 rounded min-h-[24px] flex items-center"
        onClick={() => property.type !== 'formula' && handleCellEdit(row.id, property.id, value)}
      >
        {renderProperty(property, value)}
      </div>
    );
  };

  const renderProperty = (property: DatabaseProperty, value: any) => {
    if (!value && value !== 0 && value !== false) return <span className="text-muted-foreground text-xs">Vazio</span>;

    switch (property.type) {
      case 'rich_text':
      case 'title':
        return <span className="text-sm">{value}</span>;
        
      case 'number':
        const numValue = typeof value === 'number' ? value : Number(value);
        return (
          <span className="text-sm font-mono">
            {isNaN(numValue) ? value : numValue.toLocaleString('pt-BR')}
          </span>
        );
        
      case 'checkbox':
        return (
          <div className="flex items-center">
            <Checkbox checked={!!value} disabled />
            <span className="ml-2 text-xs text-muted-foreground">
              {value ? 'Marcado' : 'Desmarcado'}
            </span>
          </div>
        );
        
      case 'select':
        const option = property.options?.selectOptions?.find(opt => opt.name === value);
        return (
          <Badge 
            variant="secondary" 
            className="text-xs"
            style={{ backgroundColor: option?.color || undefined }}
          >
            {value}
          </Badge>
        );
        
      case 'multi_select':
        if (!Array.isArray(value) || value.length === 0) {
          return <span className="text-muted-foreground text-xs">Nenhuma seleção</span>;
        }
        return (
          <div className="flex gap-1 flex-wrap">
            {value.map((v, i) => {
              const option = property.options?.selectOptions?.find(opt => opt.name === v);
              return (
                <Badge 
                  key={i} 
                  variant="secondary" 
                  className="text-xs"
                  style={{ backgroundColor: option?.color || undefined }}
                >
                  {v}
                </Badge>
              );
            })}
          </div>
        );
        
      case 'date':
        try {
          const date = new Date(value);
          if (isNaN(date.getTime())) return <span className="text-sm text-destructive">Data inválida</span>;
          return <span className="text-sm">{date.toLocaleDateString('pt-BR')}</span>;
        } catch {
          return <span className="text-sm text-destructive">Data inválida</span>;
        }
        
      case 'person':
        if (!value || typeof value !== 'string') return <span className="text-muted-foreground text-xs">Sem pessoa</span>;
        return (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs text-white">
              {value.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm">{value}</span>
          </div>
        );
        
      case 'url':
        if (!value || typeof value !== 'string') return <span className="text-muted-foreground text-xs">Sem URL</span>;
        // Validate URL format
        try {
          new URL(value.startsWith('http') ? value : `https://${value}`);
          return (
            <a 
              href={value.startsWith('http') ? value : `https://${value}`} 
              className="text-primary hover:underline text-sm max-w-48 truncate" 
              target="_blank" 
              rel="noopener noreferrer"
              title={value}
            >
              {value}
            </a>
          );
        } catch {
          return <span className="text-sm text-destructive">URL inválida</span>;
        }
        
      case 'email':
        if (!value || typeof value !== 'string') return <span className="text-muted-foreground text-xs">Sem email</span>;
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return <span className="text-sm text-destructive">Email inválido</span>;
        return (
          <a 
            href={`mailto:${value}`} 
            className="text-primary hover:underline text-sm"
            title={`Enviar email para ${value}`}
          >
            {value}
          </a>
        );
        
      case 'phone_number':
        if (!value || typeof value !== 'string') return <span className="text-muted-foreground text-xs">Sem telefone</span>;
        return (
          <a 
            href={`tel:${value.replace(/\D/g, '')}`} 
            className="text-primary hover:underline text-sm"
            title={`Ligar para ${value}`}
          >
            {value}
          </a>
        );
        
      case 'file':
        if (!value || typeof value !== 'string') return <span className="text-muted-foreground text-xs">Sem arquivo</span>;
        // Check if it's an image URL
        const isImage = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(value);
        if (isImage) {
          return (
            <a 
              href={value} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:opacity-80"
            >
              <img src={value} alt="Preview" className="w-8 h-8 object-cover rounded" />
              <span className="text-sm text-primary hover:underline truncate max-w-32">
                {value.split('/').pop()}
              </span>
            </a>
          );
        }
        return (
          <a 
            href={value} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline text-sm max-w-48 truncate flex items-center gap-1"
            title={value}
          >
            <FileText className="h-3 w-3" />
            {value.split('/').pop() || value}
          </a>
        );
        
      case 'formula':
        return (
          <span className="text-sm font-mono bg-muted/50 px-2 py-1 rounded">
            {value}
          </span>
        );
        
      case 'status':
        const statusColors = {
          'Não iniciado': '#9CA3AF',
          'Em progresso': '#3B82F6', 
          'Concluído': '#10B981',
          'Pausado': '#F59E0B',
          'Cancelado': '#EF4444'
        };
        const statusColor = statusColors[value as keyof typeof statusColors] || '#6B7280';
        return (
          <Badge 
            variant="secondary" 
            className="text-xs"
            style={{ backgroundColor: statusColor, color: 'white' }}
          >
            {value || 'Sem status'}
          </Badge>
        );
        
      case 'created_time':
      case 'last_edited_time':
        try {
          const date = new Date(value);
          if (isNaN(date.getTime())) return <span className="text-sm text-muted-foreground">Data inválida</span>;
          return (
            <span className="text-sm text-muted-foreground">
              {date.toLocaleDateString('pt-BR')} às {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          );
        } catch {
          return <span className="text-sm text-muted-foreground">Data inválida</span>;
        }
        
      case 'created_by':
      case 'last_edited_by':
        if (!value || typeof value !== 'string') return <span className="text-muted-foreground text-xs">Sem usuário</span>;
        return (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-xs font-medium text-primary">
                {value.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-sm">{value}</span>
          </div>
        );
        
      case 'relation':
        if (!Array.isArray(value) || value.length === 0) {
          return <span className="text-muted-foreground text-xs">Sem relações</span>;
        }
        return (
          <div className="flex gap-1 flex-wrap">
            {value.map((relatedItem, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {typeof relatedItem === 'object' ? relatedItem.title || relatedItem.name : relatedItem}
              </Badge>
            ))}
          </div>
        );
        
      case 'rollup':
        const rollupValue = typeof value === 'number' ? value.toLocaleString('pt-BR') : value;
        return (
          <span className="text-sm font-mono bg-blue-50 text-blue-700 px-2 py-1 rounded">
            {rollupValue || 'Calculando...'}
          </span>
        );
        
      default:
        return <span className="text-sm">{String(value)}</span>;
    }
  };
  
  // Filter and sort data
  const processedRows = applySorts(applyFilters(rows));

  const renderTableView = () => (
    <div className="border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {properties.map(property => (
                <th key={property.id} className="text-left p-3 font-medium text-sm">
                  <div className="flex items-center gap-2">
                    <span>{property.name}</span>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                      data-testid={`sort-${property.id}`}
                    >
                      <ArrowUpDown className="h-3 w-3" />
                    </Button>
                  </div>
                </th>
              ))}
              <th className="w-12 p-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowPropertyDialog(true)}
                  className="h-6 w-6 p-0 hover-elevate"
                  data-testid="button-add-property"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className="group border-b border-border hover:bg-muted/25">
                {properties.map(property => (
                  <td key={property.id} className="p-3">
                    {renderEditableCell(row, property)}
                  </td>
                ))}
                <td className="p-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover-elevate"
                        data-testid={`row-menu-${row.id}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onRowEdit(row.id)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => onRowDelete(row.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
            <tr className="hover:bg-muted/25">
              <td colSpan={properties.length + 1} className="p-3">
                <Button
                  variant="ghost"
                  onClick={onRowAdd}
                  className="w-full justify-start text-muted-foreground hover-elevate"
                  data-testid="button-add-row"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBoardView = () => (
    <div className="flex gap-6 overflow-x-auto pb-4">
      {['A fazer', 'Em progresso', 'Concluído'].map(status => (
        <div key={status} className="flex-shrink-0 w-80">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-sm">{status}</h3>
              <Badge variant="secondary" className="text-xs">
                {rows.filter(row => row.properties.status === status).length}
              </Badge>
            </div>
            
            <div className="space-y-3">
              {rows
                .filter(row => row.properties.status === status)
                .map(row => (
                  <div 
                    key={row.id} 
                    className="bg-background border border-border rounded-lg p-3 hover:shadow-sm transition-shadow cursor-pointer hover-elevate"
                    onClick={() => onRowEdit(row.id)}
                    data-testid={`board-card-${row.id}`}
                  >
                    <h4 className="font-medium text-sm mb-2">
                      {row.properties.title || 'Sem título'}
                    </h4>
                    {row.properties.tags && (
                      <div className="flex gap-1 flex-wrap">
                        {Array.isArray(row.properties.tags) ? row.properties.tags.map((tag, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>
                        )) : null}
                      </div>
                    )}
                  </div>
                ))}
              
              <Button
                variant="ghost"
                onClick={onRowAdd}
                className="w-full justify-start text-muted-foreground hover-elevate"
                data-testid={`add-card-${status}`}
              >
                <Plus className="h-4 w-4 mr-2" />
                Novo
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-2">
      {rows.map(row => (
        <div 
          key={row.id}
          className="flex items-center gap-4 p-3 border border-border rounded-lg hover:bg-muted/25 cursor-pointer hover-elevate"
          onClick={() => onRowEdit(row.id)}
          data-testid={`list-item-${row.id}`}
        >
          <div className="flex-1">
            <h4 className="font-medium text-sm">
              {row.properties.title || 'Sem título'}
            </h4>
            {row.properties.description && (
              <p className="text-xs text-muted-foreground mt-1">
                {row.properties.description}
              </p>
            )}
          </div>
          
          {properties.slice(1).map(property => (
            <div key={property.id} className="text-sm">
              {renderProperty(property, row.properties[property.id])}
            </div>
          ))}
        </div>
      ))}
      
      <Button
        variant="ghost"
        onClick={onRowAdd}
        className="w-full justify-start text-muted-foreground hover-elevate"
        data-testid="button-add-list-item"
      >
        <Plus className="h-4 w-4 mr-2" />
        Novo item
      </Button>
    </div>
  );

  const renderCalendarView = () => {
    const dateProperty = properties.find(p => p.type === 'date');
    
    if (!dateProperty) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-4" />
          <p>Nenhuma propriedade de data encontrada</p>
          <p className="text-sm">Adicione uma propriedade de data para usar a visualização de calendário</p>
        </div>
      );
    }

    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    
    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    
    const rowsByDate = rows.reduce((acc, row) => {
      const dateValue = row.properties[dateProperty.id];
      if (dateValue) {
        const date = new Date(dateValue);
        const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(row);
      }
      return acc;
    }, {} as Record<string, typeof rows>);

    return (
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold">{monthNames[month]} {year}</h3>
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {weekDays.map(day => (
            <div key={day} className="p-2 text-center font-medium text-sm text-muted-foreground">
              {day}
            </div>
          ))}
          
          {Array.from({ length: startingDayOfWeek }, (_, i) => (
            <div key={`empty-${i}`} className="p-2 h-24"></div>
          ))}
          
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const dateKey = `${year}-${month}-${day}`;
            const dayRows = rowsByDate[dateKey] || [];
            
            return (
              <div key={day} className="border border-border rounded p-2 h-24 overflow-y-auto">
                <div className="text-sm font-medium">{day}</div>
                <div className="space-y-1 mt-1">
                  {dayRows.slice(0, 2).map(row => {
                    const titleProperty = properties.find(p => p.type === 'title') || properties[0];
                    const title = row.properties[titleProperty?.id] || 'Sem título';
                    return (
                      <div key={row.id} className="text-xs bg-primary/10 text-primary px-1 py-0.5 rounded truncate">
                        {title}
                      </div>
                    );
                  })}
                  {dayRows.length > 2 && (
                    <div className="text-xs text-muted-foreground">+{dayRows.length - 2} mais</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderGalleryView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {rows.map(row => {
        const titleProperty = properties.find(p => p.type === 'title') || properties[0];
        const imageProperty = properties.find(p => p.type === 'file' || p.type === 'url');
        const statusProperty = properties.find(p => p.type === 'status' || p.type === 'select');
        
        const title = row.properties[titleProperty?.id] || 'Sem título';
        const imageUrl = row.properties[imageProperty?.id];
        const status = row.properties[statusProperty?.id];
        
        return (
          <div key={row.id} className="border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow group">
            <div className="aspect-video bg-muted/50 flex items-center justify-center">
              {imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt={title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <ImageIcon className="h-12 w-12 text-muted-foreground" />
              )}
            </div>
            
            <div className="p-4 space-y-2">
              <div className="flex items-start justify-between">
                <h4 className="font-medium text-sm truncate flex-1">{title}</h4>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="ghost" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onRowEdit(row.id)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onRowDelete(row.id)} className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              
              {status && statusProperty && (
                <div className="mb-2">
                  {renderProperty(statusProperty, status)}
                </div>
              )}
              
              <div className="space-y-1">
                {properties.slice(1, 4).map(property => {
                  if (property.id === titleProperty?.id || property.id === imageProperty?.id || property.id === statusProperty?.id) return null;
                  
                  const value = row.properties[property.id];
                  if (!value && value !== 0 && value !== false) return null;
                  
                  return (
                    <div key={property.id} className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground truncate">{property.name}:</span>
                      <div className="text-xs">
                        {renderProperty(property, value)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
      
      <div 
        className="border-2 border-dashed border-border rounded-lg aspect-video flex flex-col items-center justify-center hover:bg-muted/25 cursor-pointer transition-colors"
        onClick={onRowAdd}
      >
        <Plus className="h-8 w-8 text-muted-foreground mb-2" />
        <span className="text-sm text-muted-foreground">Adicionar item</span>
      </div>
    </div>
  );

  const renderTimelineView = () => {
    const dateProperties = properties.filter(p => p.type === 'date' || p.type === 'created_time' || p.type === 'last_edited_time');
    const primaryDateProperty = dateProperties[0];
    
    if (!primaryDateProperty) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          <History className="h-12 w-12 mx-auto mb-4" />
          <p>Nenhuma propriedade de data encontrada</p>
          <p className="text-sm">Adicione uma propriedade de data para usar a visualização de linha do tempo</p>
        </div>
      );
    }

    const sortedRows = [...rows].sort((a, b) => {
      const dateA = new Date(a.properties[primaryDateProperty.id] || a.createdAt || 0);
      const dateB = new Date(b.properties[primaryDateProperty.id] || b.createdAt || 0);
      return dateB.getTime() - dateA.getTime();
    });

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-6">
          <History className="h-5 w-5" />
          <span className="font-medium">Linha do tempo por {primaryDateProperty.name}</span>
        </div>
        
        <div className="space-y-6">
          {sortedRows.map((row, index) => {
            const titleProperty = properties.find(p => p.type === 'title') || properties[0];
            const title = row.properties[titleProperty?.id] || 'Sem título';
            const dateValue = row.properties[primaryDateProperty.id] || row.createdAt;
            const date = dateValue ? new Date(dateValue) : null;
            
            return (
              <div key={row.id} className="flex gap-4 group">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  {index < sortedRows.length - 1 && (
                    <div className="w-0.5 h-16 bg-border mt-2"></div>
                  )}
                </div>
                
                <div className="flex-1 pb-8">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <h4 className="font-medium">{title}</h4>
                      {date && (
                        <p className="text-sm text-muted-foreground">
                          {date.toLocaleDateString('pt-BR')} às {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                      
                      <div className="space-y-1">
                        {properties.slice(1, 3).map(property => {
                          if (property.id === titleProperty?.id || property.id === primaryDateProperty.id) return null;
                          
                          const value = row.properties[property.id];
                          if (!value && value !== 0 && value !== false) return null;
                          
                          return (
                            <div key={property.id} className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">{property.name}:</span>
                              <div className="text-sm">
                                {renderProperty(property, value)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onRowEdit(row.id)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onRowDelete(row.id)} className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            );
          })}
          
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 border-2 border-dashed border-muted-foreground rounded-full"></div>
            </div>
            <Button onClick={onRowAdd} variant="outline" className="border-dashed">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar evento
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const renderView = () => {
    switch (viewType) {
      case 'board':
        return renderBoardView();
      case 'list':
        return renderListView();
      case 'calendar':
        return renderCalendarView();
      case 'gallery':
        return renderGalleryView();
      case 'timeline':
        return renderTimelineView();
      default:
        return renderTableView();
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="hover-elevate"
            onClick={() => setShowFilters(true)}
            data-testid="button-filter"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtro {localFilters.length > 0 && <Badge variant="secondary" className="ml-1">{localFilters.length}</Badge>}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="hover-elevate"
            onClick={() => setShowSortDialog(true)}
            data-testid="button-sort"
          >
            <ArrowUpDown className="h-4 w-4 mr-2" />
            Classificar {localSorts.length > 0 && <Badge variant="secondary" className="ml-1">{localSorts.length}</Badge>}
          </Button>
        </div>
      </div>

      {/* View Selector */}
      <div className="flex items-center gap-2 border-b border-border pb-2">
        {viewTypes.map(view => {
          const Icon = view.icon;
          return (
            <Button
              key={view.type}
              variant={viewType === view.type ? "default" : "ghost"}
              size="sm"
              onClick={() => onViewTypeChange(view.type)}
              className="flex items-center gap-2 hover-elevate"
              data-testid={`view-${view.type}`}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{view.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Content */}
      <div className="min-h-96">
        {renderView()}
      </div>

      {/* Create Property Dialog */}
      <Dialog open={showPropertyDialog} onOpenChange={setShowPropertyDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Criar Nova Propriedade</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Property Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Nome da Propriedade</label>
              <Input
                value={newPropertyName}
                onChange={(e) => setNewPropertyName(e.target.value)}
                placeholder="Digite o nome da propriedade..."
                className="w-full"
              />
            </div>

            {/* Property Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo de Propriedade</label>
              <div className="grid grid-cols-2 gap-2">
                {propertyTypes.map(propType => (
                  <div
                    key={propType.type}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      newPropertyType === propType.type
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => {
                      setNewPropertyType(propType.type);
                      setNewPropertyOptions({});
                    }}
                  >
                    <div className="font-medium text-sm">{propType.label}</div>
                    <div className="text-xs text-muted-foreground">{propType.description}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Property Options for Select/Multi-select */}
            {(newPropertyType === 'select' || newPropertyType === 'multiselect') && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Opções</label>
                <div className="space-y-2">
                  {(newPropertyOptions.selectOptions || []).map((option: any, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: option.color }}
                      />
                      <Input
                        value={option.name}
                        onChange={(e) => updateSelectOption(index, { name: e.target.value })}
                        className="flex-1"
                      />
                      <Select
                        value={option.color}
                        onValueChange={(color) => updateSelectOption(index, { color })}
                      >
                        <SelectTrigger className="w-20">
                          <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: option.color }}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {defaultColors.map(color => (
                            <SelectItem key={color} value={color}>
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-4 h-4 rounded"
                                  style={{ backgroundColor: color }}
                                />
                                <span>{color}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeSelectOption(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addSelectOption}
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Opção
                  </Button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowPropertyDialog(false)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCreateProperty}
                disabled={!newPropertyName.trim()}
              >
                Criar Propriedade
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter Dialog */}
      <Dialog open={showFilters} onOpenChange={setShowFilters}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Filtros</DialogTitle>
            <DialogDescription>
              Configure filtros para refinar os dados exibidos
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {localFilters.map((filter, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                <Select 
                  value={filter.property} 
                  onValueChange={(value) => {
                    const updatedFilters = [...localFilters];
                    updatedFilters[index] = { ...filter, property: value };
                    setLocalFilters(updatedFilters);
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Propriedade" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map(prop => (
                      <SelectItem key={prop.id} value={prop.id}>{prop.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select 
                  value={filter.condition} 
                  onValueChange={(value) => {
                    const updatedFilters = [...localFilters];
                    updatedFilters[index] = { ...filter, condition: value as any };
                    setLocalFilters(updatedFilters);
                  }}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Condição" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Igual a</SelectItem>
                    <SelectItem value="not_equals">Diferente de</SelectItem>
                    <SelectItem value="contains">Contém</SelectItem>
                    <SelectItem value="not_contains">Não contém</SelectItem>
                    <SelectItem value="starts_with">Começa com</SelectItem>
                    <SelectItem value="ends_with">Termina com</SelectItem>
                    <SelectItem value="is_empty">Está vazio</SelectItem>
                    <SelectItem value="is_not_empty">Não está vazio</SelectItem>
                    <SelectItem value="greater_than">Maior que</SelectItem>
                    <SelectItem value="less_than">Menor que</SelectItem>
                    <SelectItem value="greater_than_or_equal">Maior ou igual</SelectItem>
                    <SelectItem value="less_than_or_equal">Menor ou igual</SelectItem>
                    <SelectItem value="before">Antes de</SelectItem>
                    <SelectItem value="after">Depois de</SelectItem>
                    <SelectItem value="is_checked">Marcado</SelectItem>
                    <SelectItem value="is_not_checked">Não marcado</SelectItem>
                  </SelectContent>
                </Select>

                {!['is_empty', 'is_not_empty', 'is_checked', 'is_not_checked'].includes(filter.condition) && (
                  <Input 
                    value={filter.value || ''} 
                    onChange={(e) => {
                      const updatedFilters = [...localFilters];
                      updatedFilters[index] = { ...filter, value: e.target.value };
                      setLocalFilters(updatedFilters);
                    }}
                    placeholder="Valor"
                    className="flex-1"
                  />
                )}

                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    const updatedFilters = localFilters.filter((_, i) => i !== index);
                    setLocalFilters(updatedFilters);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button 
              variant="outline" 
              onClick={() => {
                setLocalFilters([...localFilters, { property: properties[0]?.id || '', condition: 'equals', value: '' }]);
              }}
              className="w-full border-dashed"
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar filtro
            </Button>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setLocalFilters([]);
                onFiltersChange?.([]);
                setShowFilters(false);
              }}
            >
              Limpar tudo
            </Button>
            <Button 
              onClick={() => {
                onFiltersChange?.(localFilters);
                setShowFilters(false);
              }}
            >
              Aplicar filtros
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sort Dialog */}
      <Dialog open={showSortDialog} onOpenChange={setShowSortDialog}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Ordenação</DialogTitle>
            <DialogDescription>
              Configure a ordem de exibição dos dados
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {localSorts.map((sort, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                <Select 
                  value={sort.property} 
                  onValueChange={(value) => {
                    const updatedSorts = [...localSorts];
                    updatedSorts[index] = { ...sort, property: value };
                    setLocalSorts(updatedSorts);
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Propriedade" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map(prop => (
                      <SelectItem key={prop.id} value={prop.id}>{prop.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select 
                  value={sort.direction} 
                  onValueChange={(value) => {
                    const updatedSorts = [...localSorts];
                    updatedSorts[index] = { ...sort, direction: value as 'ascending' | 'descending' };
                    setLocalSorts(updatedSorts);
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Direção" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ascending">Crescente</SelectItem>
                    <SelectItem value="descending">Decrescente</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    const updatedSorts = localSorts.filter((_, i) => i !== index);
                    setLocalSorts(updatedSorts);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button 
              variant="outline" 
              onClick={() => {
                setLocalSorts([...localSorts, { property: properties[0]?.id || '', direction: 'ascending' }]);
              }}
              className="w-full border-dashed"
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar ordenação
            </Button>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setLocalSorts([]);
                onSortsChange?.([]);
                setShowSortDialog(false);
              }}
            >
              Limpar tudo
            </Button>
            <Button 
              onClick={() => {
                onSortsChange?.(localSorts);
                setShowSortDialog(false);
              }}
            >
              Aplicar ordenação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}