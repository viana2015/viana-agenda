import { Badge } from "@/components/ui/badge";
import { UserRole } from "@/lib/permissions";
import { Shield, User } from "lucide-react";

interface RoleBadgeProps {
  role: UserRole;
  className?: string;
}

const roleConfig = {
  admin: {
    label: "Administrador",
    variant: "destructive" as const,
    icon: Shield,
  },
  user: {
    label: "Usuário",
    variant: "secondary" as const,
    icon: User,
  },
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const config = roleConfig[role];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className={className}>
      <Icon className="mr-1 h-3 w-3" />
      {config.label}
    </Badge>
  );
}
