"use client";

import { Shield, User, Users, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usersTables } from "@/db/schema";

type UserWithJoinDate = typeof usersTables.$inferSelect & {
  joinedAt: Date;
};

interface UserStatsProps {
  users: UserWithJoinDate[];
}

export function UserStats({ users }: UserStatsProps) {
  const totalUsers = users.length;
  const adminUsers = users.filter((user) => user.role === "admin").length;
  const regularUsers = users.filter((user) => user.role === "user").length;

  // Usuários que se juntaram nos últimos 30 dias
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentUsers = users.filter(
    (user) => user.joinedAt > thirtyDaysAgo,
  ).length;

  const stats = [
    {
      title: "Total de Usuários",
      value: totalUsers,
      icon: Users,
      description: "Usuários ativos na clínica",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Administradores",
      value: adminUsers,
      icon: Shield,
      description: "Usuários com permissões administrativas",
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      title: "Usuários Comuns",
      value: regularUsers,
      icon: User,
      description: "Usuários com permissões padrão",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Novos (30 dias)",
      value: recentUsers,
      icon: Clock,
      description: "Usuários que se juntaram recentemente",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={`rounded-full p-2 ${stat.bgColor}`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-muted-foreground mt-1 text-xs">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
