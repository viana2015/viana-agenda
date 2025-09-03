"use client";

import { useState } from "react";
import {
  Settings,
  Shield,
  Mail,
  Clock,
  AlertTriangle,
  Save,
  RefreshCw,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface UserSettingsPanelProps {
  className?: string;
}

export function UserSettingsPanel({ className }: UserSettingsPanelProps) {
  const [settings, setSettings] = useState({
    // Configurações de segurança
    requireEmailVerification: true,
    sessionTimeout: "24", // horas
    passwordMinLength: 8,
    requireStrongPasswords: true,

    // Configurações de convites
    allowUserInvites: false,
    inviteExpiration: "7", // dias
    autoAssignRole: "user" as "admin" | "user",

    // Configurações de notificações
    notifyRoleChanges: true,
    notifyNewUsers: true,
    notifyFailedLogins: true,

    // Configurações gerais
    welcomeMessage:
      "Bem-vindo à nossa clínica! Sua conta foi criada com sucesso.",
    defaultUserQuota: "100", // MB
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simular salvamento
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Configurações salvas com sucesso", {
        description: "As alterações foram aplicadas ao sistema.",
      });
    } catch (error) {
      toast.error("Erro ao salvar configurações", {
        description: "Tente novamente em alguns minutos.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSettings({
      requireEmailVerification: true,
      sessionTimeout: "24",
      passwordMinLength: 8,
      requireStrongPasswords: true,
      allowUserInvites: false,
      inviteExpiration: "7",
      autoAssignRole: "user",
      notifyRoleChanges: true,
      notifyNewUsers: true,
      notifyFailedLogins: true,
      welcomeMessage:
        "Bem-vindo à nossa clínica! Sua conta foi criada com sucesso.",
      defaultUserQuota: "100",
    });

    toast.info("Configurações restauradas para o padrão");
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Configurações de Segurança */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Segurança
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Verificação de Email Obrigatória</Label>
              <p className="text-muted-foreground text-sm">
                Novos usuários devem verificar o email antes de acessar
              </p>
            </div>
            <Switch
              checked={settings.requireEmailVerification}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, requireEmailVerification: checked })
              }
            />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Timeout de Sessão (horas)</Label>
              <Select
                value={settings.sessionTimeout}
                onValueChange={(value) =>
                  setSettings({ ...settings, sessionTimeout: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hora</SelectItem>
                  <SelectItem value="8">8 horas</SelectItem>
                  <SelectItem value="24">24 horas</SelectItem>
                  <SelectItem value="168">7 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tamanho Mínimo da Senha</Label>
              <Input
                type="number"
                min="6"
                max="20"
                value={settings.passwordMinLength}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    passwordMinLength: parseInt(e.target.value) || 8,
                  })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Exigir Senhas Fortes</Label>
              <p className="text-muted-foreground text-sm">
                Incluir números, letras maiúsculas e símbolos
              </p>
            </div>
            <Switch
              checked={settings.requireStrongPasswords}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, requireStrongPasswords: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Configurações de Convites */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Convites de Usuários
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Permitir Convites de Usuários</Label>
              <p className="text-muted-foreground text-sm">
                Usuários não-admin podem convidar outros usuários
              </p>
            </div>
            <Switch
              checked={settings.allowUserInvites}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, allowUserInvites: checked })
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Expiração do Convite (dias)</Label>
              <Select
                value={settings.inviteExpiration}
                onValueChange={(value) =>
                  setSettings({ ...settings, inviteExpiration: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 dia</SelectItem>
                  <SelectItem value="3">3 dias</SelectItem>
                  <SelectItem value="7">7 dias</SelectItem>
                  <SelectItem value="14">14 dias</SelectItem>
                  <SelectItem value="30">30 dias</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Role Padrão para Novos Usuários</Label>
              <Select
                value={settings.autoAssignRole}
                onValueChange={(value: "admin" | "user") =>
                  setSettings({ ...settings, autoAssignRole: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">Usuário</SelectItem>
                  <SelectItem value="admin">Administrador</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Mensagem de Boas-vindas</Label>
            <Textarea
              placeholder="Mensagem que aparece no email de convite..."
              value={settings.welcomeMessage}
              onChange={(e) =>
                setSettings({ ...settings, welcomeMessage: e.target.value })
              }
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Configurações de Notificações */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Notificações para Admins
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Mudanças de Role</Label>
            <Switch
              checked={settings.notifyRoleChanges}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, notifyRoleChanges: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>Novos Usuários</Label>
            <Switch
              checked={settings.notifyNewUsers}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, notifyNewUsers: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>Tentativas de Login Falhadas</Label>
            <Switch
              checked={settings.notifyFailedLogins}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, notifyFailedLogins: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Botões de ação */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={handleReset}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Restaurar Padrões
        </Button>

        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading ? (
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}
