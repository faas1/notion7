import { useState } from "react";
import { 
  User,
  Settings,
  HelpCircle,
  LogOut,
  Bell,
  Moon,
  Sun,
  Monitor,
  Users,
  CreditCard,
  Download
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface UserMenuProps {
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  onLogout: () => void;
  currentTheme: 'light' | 'dark' | 'system';
}

export default function UserMenu({ user, onThemeChange, onLogout, currentTheme }: UserMenuProps) {
  const [notifications] = useState(3); // Mock notification count

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const themeOptions = [
    { value: 'light' as const, label: 'Claro', icon: Sun },
    { value: 'dark' as const, label: 'Escuro', icon: Moon },
    { value: 'system' as const, label: 'Sistema', icon: Monitor },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full hover-elevate" data-testid="button-user-menu">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          {notifications > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
            >
              {notifications}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent className="w-64" align="end" forceMount>
        {/* User Info */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user.name}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        {/* Account Actions */}
        <DropdownMenuItem className="hover-elevate" data-testid="menu-profile">
          <User className="mr-2 h-4 w-4" />
          <span>Meu Perfil</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem className="hover-elevate" data-testid="menu-notifications">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center">
              <Bell className="mr-2 h-4 w-4" />
              <span>Notificações</span>
            </div>
            {notifications > 0 && (
              <Badge variant="secondary" className="ml-2">
                {notifications}
              </Badge>
            )}
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem className="hover-elevate" data-testid="menu-team">
          <Users className="mr-2 h-4 w-4" />
          <span>Configurar Equipe</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="hover-elevate" data-testid="menu-billing">
          <CreditCard className="mr-2 h-4 w-4" />
          <span>Cobrança</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Theme Selector */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="hover-elevate" data-testid="menu-theme">
            <Sun className="mr-2 h-4 w-4" />
            <span>Tema</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {themeOptions.map((theme) => {
              const IconComponent = theme.icon;
              return (
                <DropdownMenuItem
                  key={theme.value}
                  onClick={() => onThemeChange(theme.value)}
                  className={`hover-elevate ${currentTheme === theme.value ? 'bg-accent' : ''}`}
                  data-testid={`theme-${theme.value}`}
                >
                  <IconComponent className="mr-2 h-4 w-4" />
                  <span>{theme.label}</span>
                  {currentTheme === theme.value && (
                    <span className="ml-auto">✓</span>
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        {/* App Actions */}
        <DropdownMenuItem className="hover-elevate" data-testid="menu-settings">
          <Settings className="mr-2 h-4 w-4" />
          <span>Configurações</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="hover-elevate" data-testid="menu-download">
          <Download className="mr-2 h-4 w-4" />
          <span>Baixar Apps</span>
        </DropdownMenuItem>

        <DropdownMenuItem className="hover-elevate" data-testid="menu-help">
          <HelpCircle className="mr-2 h-4 w-4" />
          <span>Ajuda e Suporte</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem 
          onClick={onLogout}
          className="hover-elevate text-destructive focus:text-destructive" 
          data-testid="menu-logout"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sair</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}