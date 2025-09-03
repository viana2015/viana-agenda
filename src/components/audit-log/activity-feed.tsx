"use client";

import {
  Clock,
  Shield,
  User,
  UserPlus,
  UserMinus,
  Edit,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ActivityItem {
  id: string;
  type:
    | "user_created"
    | "user_role_changed"
    | "user_deleted"
    | "data_deleted"
    | "data_edited";
  user: {
    name: string;
    email: string;
    image?: string;
  };
  target?: {
    type: "user" | "patient" | "doctor" | "appointment";
    name: string;
  };
  details?: string;
  timestamp: Date;
}

interface ActivityFeedProps {
  activities: ActivityItem[];
  maxItems?: number;
}

const activityConfig = {
  user_created: {
    icon: UserPlus,
    color: "text-green-600",
    bgColor: "bg-green-100",
    label: "Usuário criado",
  },
  user_role_changed: {
    icon: Shield,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
    label: "Role alterado",
  },
  user_deleted: {
    icon: UserMinus,
    color: "text-red-600",
    bgColor: "bg-red-100",
    label: "Usuário removido",
  },
  data_deleted: {
    icon: Trash2,
    color: "text-red-600",
    bgColor: "bg-red-100",
    label: "Dados excluídos",
  },
  data_edited: {
    icon: Edit,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
    label: "Dados editados",
  },
};

export function ActivityFeed({ activities, maxItems = 10 }: ActivityFeedProps) {
  const displayActivities = activities.slice(0, maxItems);

  const getActivityDescription = (activity: ActivityItem): string => {
    switch (activity.type) {
      case "user_created":
        return `criou o usuário ${activity.target?.name}`;
      case "user_role_changed":
        return `alterou o role do usuário ${activity.target?.name}`;
      case "user_deleted":
        return `removeu o usuário ${activity.target?.name}`;
      case "data_deleted":
        return `excluiu ${activity.target?.type}: ${activity.target?.name}`;
      case "data_edited":
        return `editou ${activity.target?.type}: ${activity.target?.name}`;
      default:
        return "realizou uma ação";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Atividades Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {displayActivities.length > 0 ? (
            <div className="space-y-4">
              {displayActivities.map((activity) => {
                const config = activityConfig[activity.type];
                const Icon = config.icon;
                const userInitials = activity.user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase();

                return (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className={`rounded-full p-2 ${config.bgColor}`}>
                      <Icon className={`h-4 w-4 ${config.color}`} />
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={activity.user.image} />
                          <AvatarFallback className="text-xs">
                            {userInitials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">
                          {activity.user.name}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {config.label}
                        </Badge>
                      </div>

                      <p className="text-muted-foreground text-sm">
                        {getActivityDescription(activity)}
                        {activity.details && (
                          <span className="mt-1 block text-xs">
                            {activity.details}
                          </span>
                        )}
                      </p>

                      <p className="text-muted-foreground text-xs">
                        {formatDistanceToNow(activity.timestamp, {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center">
              <Clock className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
              <p className="text-muted-foreground">
                Nenhuma atividade recente encontrada
              </p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
