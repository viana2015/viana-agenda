"use client";

import { useRouter } from "next/navigation";
import {
  User,
  Building2,
  Link2,
  Users,
  Settings,
  BarChart3,
  Shield,
  Plus,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";

const adminActions = [
  {
    id: "register-user",
    title: "Cadastrar Usuário",
    description: "Registre um novo usuário no sistema",
    icon: User,
    href: "/admin/register-user",
    color: "text-blue-500",
    bgColor: "bg-blue-50",
  },
  {
    id: "register-clinic",
    title: "Cadastrar Clínica",
    description: "Registre uma nova clínica no sistema",
    icon: Building2,
    href: "/admin/register-clinic",
    color: "text-green-500",
    bgColor: "bg-green-50",
  },
  {
    id: "associate-user",
    title: "Associar Usuário",
    description: "Vincule um usuário a uma clínica",
    icon: Link2,
    href: "/admin/associate-user",
    color: "text-purple-500",
    bgColor: "bg-purple-50",
  },
];

const managementActions = [
  {
    id: "manage-users",
    title: "Gerenciar Usuários",
    description: "Visualize e gerencie todos os usuários",
    icon: Users,
    href: "/users",
    color: "text-orange-500",
    bgColor: "bg-orange-50",
  },
  {
    id: "manage-clinics",
    title: "Gerenciar Clínicas",
    description: "Visualize e gerencie todas as clínicas",
    icon: Building2,
    href: "/admin/manage-clinics",
    color: "text-teal-500",
    bgColor: "bg-teal-50",
  },
  {
    id: "system-settings",
    title: "Configurações",
    description: "Configure parâmetros do sistema",
    icon: Settings,
    href: "/admin/settings",
    color: "text-gray-500",
    bgColor: "bg-gray-50",
  },
];

export default function AdminPage() {
  const router = useRouter();
  const { isSuperAdmin } = usePermissions();

  // Redirecionar se não for super admin
  if (!isSuperAdmin()) {
    router.push("/dashboard");
    return null;
  }

  return (
    <PageContainer>
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-4 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <Shield className="h-8 w-8 text-red-500" />
            <h1 className="text-4xl font-bold tracking-tight">
              Painel do Super Administrador
            </h1>
          </div>
          <p className="text-muted-foreground mx-auto max-w-2xl text-xl">
            Gerencie usuários, clínicas e configure o sistema com acesso total
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Usuários
              </CardTitle>
              <Users className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24</div>
              <p className="text-muted-foreground text-xs">
                +2 novos esta semana
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Clínicas
              </CardTitle>
              <Building2 className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-muted-foreground text-xs">+1 nova este mês</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Admins de Clínica
              </CardTitle>
              <Shield className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-muted-foreground text-xs">1 por clínica</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sistema</CardTitle>
              <BarChart3 className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Online</div>
              <p className="text-muted-foreground text-xs">
                Funcionando perfeitamente
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="mb-6 flex items-center gap-2 text-2xl font-semibold">
            <Plus className="h-6 w-6" />
            Ações Rápidas
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {adminActions.map((action) => {
              const Icon = action.icon;
              return (
                <Card
                  key={action.id}
                  className="group cursor-pointer transition-shadow hover:shadow-lg"
                  onClick={() => router.push(action.href)}
                >
                  <CardHeader>
                    <div
                      className={`h-12 w-12 rounded-lg ${action.bgColor} mb-4 flex items-center justify-center`}
                    >
                      <Icon className={`h-6 w-6 ${action.color}`} />
                    </div>
                    <CardTitle className="flex items-center justify-between">
                      {action.title}
                      <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                    </CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Management */}
        <div>
          <h2 className="mb-6 flex items-center gap-2 text-2xl font-semibold">
            <Settings className="h-6 w-6" />
            Gerenciamento
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {managementActions.map((action) => {
              const Icon = action.icon;
              return (
                <Card
                  key={action.id}
                  className="group cursor-pointer transition-shadow hover:shadow-lg"
                  onClick={() => router.push(action.href)}
                >
                  <CardHeader>
                    <div
                      className={`h-12 w-12 rounded-lg ${action.bgColor} mb-4 flex items-center justify-center`}
                    >
                      <Icon className={`h-6 w-6 ${action.color}`} />
                    </div>
                    <CardTitle className="flex items-center justify-between">
                      {action.title}
                      <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                    </CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
            <CardDescription>
              Últimas ações realizadas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-lg bg-blue-50 p-3">
                <User className="h-5 w-5 text-blue-500" />
                <div className="flex-1">
                  <p className="font-medium">Novo usuário cadastrado</p>
                  <p className="text-muted-foreground text-sm">
                    Dr. João Silva foi adicionado ao sistema
                  </p>
                </div>
                <span className="text-muted-foreground text-sm">2h atrás</span>
              </div>

              <div className="flex items-center gap-4 rounded-lg bg-green-50 p-3">
                <Building2 className="h-5 w-5 text-green-500" />
                <div className="flex-1">
                  <p className="font-medium">Clínica registrada</p>
                  <p className="text-muted-foreground text-sm">
                    Clínica Norte foi adicionada ao sistema
                  </p>
                </div>
                <span className="text-muted-foreground text-sm">
                  1 dia atrás
                </span>
              </div>

              <div className="flex items-center gap-4 rounded-lg bg-purple-50 p-3">
                <Link2 className="h-5 w-5 text-purple-500" />
                <div className="flex-1">
                  <p className="font-medium">Usuário associado</p>
                  <p className="text-muted-foreground text-sm">
                    Dra. Maria foi associada à Clínica Central
                  </p>
                </div>
                <span className="text-muted-foreground text-sm">
                  2 dias atrás
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
