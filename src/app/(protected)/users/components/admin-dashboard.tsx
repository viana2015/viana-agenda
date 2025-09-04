"use client";

import { useState } from "react";
import {
  Users,
  Shield,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ActivityFeed } from "@/components/audit-log/activity-feed";
import { usersTables } from "@/db/schema";

type UserWithJoinDate = typeof usersTables.$inferSelect & {
  joinedAt: Date;
};

interface AdminDashboardProps {
  users: UserWithJoinDate[];
}

export function AdminDashboard({ users }: AdminDashboardProps) {
  const [timeRange, setTimeRange] = useState("30d");

  // Estatísticas calculadas
  const totalUsers = users.length;
  const adminUsers = users.filter(
    (u) => u.role === "super_admin" || u.role === "clinic_admin",
  ).length;
  const superAdminUsers = users.filter((u) => u.role === "super_admin").length;
  const clinicAdminUsers = users.filter(
    (u) => u.role === "clinic_admin",
  ).length;
  const regularUsers = users.filter((u) => u.role === "user").length;
  const verifiedUsers = users.filter((u) => u.emailVerified).length;
  const pendingUsers = totalUsers - verifiedUsers;

  const verificationRate =
    totalUsers > 0 ? (verifiedUsers / totalUsers) * 100 : 0;
  const adminRate = totalUsers > 0 ? (adminUsers / totalUsers) * 100 : 0;

  // Dados de crescimento simulados
  const growthData = {
    "7d": { new: 2, growth: 15 },
    "30d": { new: 8, growth: 25 },
    "90d": { new: 15, growth: 45 },
  };

  const currentGrowth =
    growthData[timeRange as keyof typeof growthData] || growthData["30d"];

  // Atividades simuladas para demonstração
  const mockActivities = [
    {
      id: "1",
      type: "user_role_changed" as const,
      user: { name: "Admin Sistema", email: "admin@clinica.com" },
      target: { type: "user" as const, name: "João Silva" },
      details: "Promovido para administrador",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h atrás
    },
    {
      id: "2",
      type: "data_deleted" as const,
      user: { name: "Admin Sistema", email: "admin@clinica.com" },
      target: { type: "patient" as const, name: "Maria Santos" },
      details: "Paciente removido por solicitação",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4h atrás
    },
    {
      id: "3",
      type: "user_created" as const,
      user: { name: "Admin Sistema", email: "admin@clinica.com" },
      target: { type: "user" as const, name: "Dr. Carlos Lima" },
      details: "Novo médico cadastrado",
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6h atrás
    },
  ];

  const systemHealth = {
    overall: 95,
    items: [
      {
        name: "Taxa de Verificação",
        value: verificationRate,
        status: verificationRate > 80 ? "good" : "warning",
      },
      { name: "Usuários Ativos", value: 92, status: "good" },
      { name: "Performance", value: 98, status: "good" },
      {
        name: "Segurança",
        value: adminRate < 30 ? 100 : 85,
        status: adminRate < 30 ? "good" : "warning",
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Métricas principais */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crescimento</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              +{currentGrowth.new}
            </div>
            <p className="text-muted-foreground text-xs">
              +{currentGrowth.growth}% nos últimos{" "}
              {timeRange === "7d"
                ? "7 dias"
                : timeRange === "30d"
                  ? "30 dias"
                  : "90 dias"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Taxa de Verificação
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {verificationRate.toFixed(1)}%
            </div>
            <div className="mt-2">
              <Progress value={verificationRate} className="h-2" />
            </div>
            <p className="text-muted-foreground mt-1 text-xs">
              {verifiedUsers} de {totalUsers} verificados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendências</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {pendingUsers}
            </div>
            <p className="text-muted-foreground text-xs">
              Usuários aguardando verificação
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saúde do Sistema
            </CardTitle>
            <div
              className={`h-4 w-4 rounded-full ${
                systemHealth.overall > 90
                  ? "bg-green-500"
                  : systemHealth.overall > 70
                    ? "bg-yellow-500"
                    : "bg-red-500"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemHealth.overall}%</div>
            <p className="text-muted-foreground text-xs">
              Todos os sistemas funcionando
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs com conteúdo detalhado */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="activity">Atividades</TabsTrigger>
          <TabsTrigger value="health">Saúde do Sistema</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição de Usuários</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Administradores</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{adminUsers}</span>
                    <Badge variant="destructive" className="text-xs">
                      {adminRate.toFixed(1)}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Usuários Comuns</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {totalUsers - adminUsers}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {(100 - adminRate).toFixed(1)}%
                    </Badge>
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total</span>
                    <span className="text-sm font-bold">{totalUsers}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status de Verificação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Verificados</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{verifiedUsers}</span>
                    <Badge variant="default" className="text-xs">
                      {verificationRate.toFixed(1)}%
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">Pendentes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{pendingUsers}</span>
                    <Badge variant="secondary" className="text-xs">
                      {(100 - verificationRate).toFixed(1)}%
                    </Badge>
                  </div>
                </div>

                {pendingUsers > 0 && (
                  <div className="border-t pt-2">
                    <Button variant="outline" size="sm" className="w-full">
                      Revisar Pendências
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <ActivityFeed activities={mockActivities} maxItems={15} />
        </TabsContent>

        <TabsContent value="health" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {systemHealth.items.map((item) => (
              <Card key={item.name}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-sm font-medium">
                    {item.name}
                    <div
                      className={`h-2 w-2 rounded-full ${
                        item.status === "good"
                          ? "bg-green-500"
                          : item.status === "warning"
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      }`}
                    />
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 text-2xl font-bold">
                    {item.value.toFixed(1)}%
                  </div>
                  <Progress value={item.value} className="h-2" />
                  <p className="text-muted-foreground mt-2 text-xs">
                    {item.status === "good"
                      ? "Funcionando perfeitamente"
                      : item.status === "warning"
                        ? "Requer atenção"
                        : "Problema detectado"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
