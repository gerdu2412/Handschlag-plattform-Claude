import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Mail,
  FileText,
  FolderOpen,
  Calendar,
  BarChart3,
  Settings,
  Receipt,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  { title: "Dashboard", url: "/buero/dashboard", icon: LayoutDashboard },
  { title: "Kundenanfragen", url: "/buero/anfragen", icon: Mail },
  { title: "Angebote", url: "/buero/angebote", icon: FileText },
  { title: "Rechnungen", url: "/buero/rechnungen", icon: Receipt },
  { title: "Dokumente", url: "/buero/dokumente", icon: FolderOpen },
  { title: "Termine", url: "/buero/termine", icon: Calendar },
  { title: "Auswertungen", url: "/buero/auswertungen", icon: BarChart3 },
  { title: "Einstellungen", url: "/buero/einstellungen", icon: Settings },
] as const;

export function AppSidebar() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon" className="absolute! h-full!">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3" />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Arbeitsbereich</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                    <Link to={item.url} className="flex items-center gap-3">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
