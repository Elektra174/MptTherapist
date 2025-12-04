import { Plus, BookOpen, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { SessionList } from "./session-list";
import type { Session } from "@shared/schema";
import { Link, useLocation } from "wouter";

interface AppSidebarProps {
  sessions: Session[];
  currentSessionId?: string;
  onSelectSession: (session: Session) => void;
  onDeleteSession: (sessionId: string) => void;
  onNewSession: () => void;
}

export function AppSidebar({
  sessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
  onNewSession,
}: AppSidebarProps) {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">М</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold">МПТ Терапевт</h1>
            <p className="text-xs text-muted-foreground">Ваш помощник</p>
          </div>
        </div>
        <Button
          onClick={onNewSession}
          className="w-full"
          data-testid="button-new-session"
        >
          <Plus className="w-4 h-4 mr-2" />
          Новая сессия
        </Button>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Навигация</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/"}>
                  <Link href="/" data-testid="nav-chat">
                    <MessageSquare className="w-4 h-4" />
                    <span>Чат</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/knowledge"}>
                  <Link href="/knowledge" data-testid="nav-knowledge">
                    <BookOpen className="w-4 h-4" />
                    <span>База знаний</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="flex-1">
          <SidebarGroupLabel>История сессий</SidebarGroupLabel>
          <SidebarGroupContent className="flex-1">
            <SessionList
              sessions={sessions}
              currentSessionId={currentSessionId}
              onSelectSession={onSelectSession}
              onDeleteSession={onDeleteSession}
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <p className="text-xs text-muted-foreground text-center">
          Метод Позитивной Трансформации
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
