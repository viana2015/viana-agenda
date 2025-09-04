"use client";
import {
  CalendarDays,
  ChevronUp,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
  Users,
  UserCog,
  Building2,
  UserPlus,
  Link as LinkIcon,
  Shield,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect, usePathname } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { usePermissions } from "@/hooks/use-permissions";
import { cn } from "@/lib/utils";

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Agendamentos",
    url: "/appointments",
    icon: CalendarDays,
  },
  {
    title: "Médicos",
    url: "/doctors",
    icon: Stethoscope,
  },
  {
    title: "Pacientes",
    url: "/patients",
    icon: Users,
  },
];

// Menu items para Super Admin
const superAdminItems = [
  {
    title: "Cadastrar Usuário",
    url: "/super-admin/register-user",
    icon: UserPlus,
  },
  {
    title: "Cadastrar Clínica",
    url: "/super-admin/register-clinic",
    icon: Building2,
  },
  {
    title: "Gerenciar Associações",
    url: "/super-admin/manage-associations",
    icon: LinkIcon,
  },
  {
    title: "Gerenciar Usuários",
    url: "/users",
    icon: UserCog,
  },
];

// Menu items para Clinic Admin
const clinicAdminItems = [
  {
    title: "Cadastrar Funcionário",
    url: "/clinic/register-employee",
    icon: UserPlus,
  },
  {
    title: "Gerenciar Funcionários",
    url: "/clinic/manage-employees",
    icon: Users,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const session = authClient.useSession();
  const { isAdmin, isSuperAdmin, isClinicAdmin } = usePermissions();
  const handleSignOut = async () => {
    await authClient.signOut();
    redirect("/authentication");
  };
  return (
    <Sidebar>
      <SidebarHeader className="border-b border-gray-200 p-4">
        <Image
          src="/Logo.svg"
          alt="Logo Karyon Agenda."
          width={136}
          height={28}
        />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Aplicação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      pathname === item.url && "bg-gray-100",
                      "hover:bg-gray-100",
                    )}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Menu para Super Admin */}
        {isSuperAdmin() && (
          <SidebarGroup>
            <SidebarGroupLabel className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-red-500" />
              Super Admin
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {superAdminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={cn(
                        pathname === item.url && "bg-gray-100",
                        "hover:bg-gray-100",
                      )}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Menu para Clinic Admin */}
        {isClinicAdmin() && (
          <SidebarGroup>
            <SidebarGroupLabel className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-orange-500" />
              Admin da Clínica
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {clinicAdminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={cn(
                        pathname === item.url && "bg-gray-100",
                        "hover:bg-gray-100",
                      )}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t border-gray-200 p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="w-full">
                  <Avatar>
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="items-center text-sm font-medium">
                      {session.data?.user?.clinic?.name}
                    </span>
                    <span className="text-xs text-gray-500">
                      {session.data?.user?.email}
                    </span>
                  </div>
                  <ChevronUp className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                className="w-[--radix-popper-anchor-width]"
              >
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer hover:bg-gray-100"
                >
                  <LogOut /> Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
