"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Link as LinkIcon,
  Unlink,
  Building2,
  User,
  Shield,
  Users,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";
import {
  associateUserClinic,
  removeUserClinicAssociation,
} from "@/actions/associate-user-clinic";
import { getUsers } from "@/actions/get-users";
import { getClinics } from "@/actions/get-clinics";
import { getAssociations } from "@/actions/get-associations";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  createdAt: Date;
};

type Clinic = {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
};

type Association = {
  userId: string;
  clinicId: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  clinic: {
    id: string;
    name: string;
    description?: string;
  };
  createdAt: Date;
};

export default function ManageAssociationsPage() {
  const router = useRouter();
  const { isSuperAdmin } = usePermissions();
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedClinic, setSelectedClinic] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [associations, setAssociations] = useState<Association[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Redirecionar se não for super admin
  if (!isSuperAdmin()) {
    router.push("/dashboard");
    return null;
  }

  // Carregar dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoadingData(true);
    try {
      const [usersResult, clinicsResult, associationsResult] =
        await Promise.all([getUsers({}), getClinics({}), getAssociations({})]);

      if (usersResult?.data?.success) {
        setUsers(usersResult.data.users);
      }

      if (clinicsResult?.data?.success) {
        setClinics(clinicsResult.data.clinics);
      }

      if (associationsResult?.data?.success) {
        setAssociations(associationsResult.data.associations);
      }
    } catch (error: any) {
      toast.error("Erro ao carregar dados", {
        description: error.message || "Tente recarregar a página",
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleAssociate = async () => {
    if (!selectedUser || !selectedClinic) {
      toast.error("Selecione um usuário e uma clínica");
      return;
    }

    // Verificar se associação já existe
    const existingAssociation = associations.find(
      (assoc) =>
        assoc.userId === selectedUser && assoc.clinicId === selectedClinic,
    );

    if (existingAssociation) {
      toast.error("Este usuário já está associado a esta clínica");
      return;
    }

    setIsLoading(true);
    try {
      const result = await associateUserClinic({
        userId: selectedUser,
        clinicId: selectedClinic,
      });

      if (result?.data?.success) {
        // Recarregar dados para mostrar a nova associação
        await loadData();
        setSelectedUser("");
        setSelectedClinic("");
        toast.success("Associação criada com sucesso!");
      }
    } catch (error: any) {
      toast.error("Erro ao criar associação", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveAssociation = async (userId: string, clinicId: string) => {
    setIsLoading(true);
    try {
      const result = await removeUserClinicAssociation({ userId, clinicId });

      if (result?.data?.success) {
        // Recarregar dados para remover a associação da lista
        await loadData();
        toast.success("Associação removida com sucesso!");
      }
    } catch (error: any) {
      toast.error("Erro ao remover associação", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "super_admin":
        return <Shield className="h-4 w-4 text-red-500" />;
      case "clinic_admin":
        return <Shield className="h-4 w-4 text-orange-500" />;
      default:
        return <User className="h-4 w-4 text-blue-500" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const colors = {
      super_admin: "bg-red-100 text-red-800",
      clinic_admin: "bg-orange-100 text-orange-800",
      user: "bg-blue-100 text-blue-800",
    };

    return (
      <Badge className={colors[role as keyof typeof colors]}>
        {role === "super_admin"
          ? "Super Admin"
          : role === "clinic_admin"
            ? "Admin Clínica"
            : "Funcionário"}
      </Badge>
    );
  };

  if (isLoadingData) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
            <p className="text-muted-foreground mt-2">Carregando dados...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <LinkIcon className="h-6 w-6 text-purple-600" />
              <h1 className="text-2xl font-bold tracking-tight">
                Gerenciar Associações
              </h1>
            </div>
            <p className="text-muted-foreground">
              Associe usuários às clínicas do sistema
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={loadData}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Atualizar
            </Button>

            <Button
              variant="outline"
              onClick={() => router.back()}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </div>
        </div>

        {/* Nova Associação */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              Nova Associação
            </CardTitle>
            <CardDescription>
              Associe um usuário a uma clínica específica
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Seletor de Usuário */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Usuário</label>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um usuário" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex items-center gap-2">
                          {getRoleIcon(user.role)}
                          <div>
                            <div className="font-medium">{user.name}</div>
                            <div className="text-muted-foreground text-xs">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Seletor de Clínica */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Clínica</label>
                <Select
                  value={selectedClinic}
                  onValueChange={setSelectedClinic}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma clínica" />
                  </SelectTrigger>
                  <SelectContent>
                    {clinics.map((clinic) => (
                      <SelectItem key={clinic.id} value={clinic.id}>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-green-500" />
                          <div>
                            <div className="font-medium">{clinic.name}</div>
                            {clinic.description && (
                              <div className="text-muted-foreground text-xs">
                                {clinic.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Botão */}
              <div className="flex items-end">
                <Button
                  onClick={handleAssociate}
                  disabled={isLoading || !selectedUser || !selectedClinic}
                  className="w-full"
                >
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  <LinkIcon className="mr-2 h-4 w-4" />
                  Associar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Associações Atuais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Associações Atuais
            </CardTitle>
            <CardDescription>
              Visualize e gerencie as associações existentes
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {associations.length === 0 ? (
                <div className="text-muted-foreground py-8 text-center">
                  <Users className="mx-auto mb-4 h-12 w-12 opacity-50" />
                  <p>Nenhuma associação encontrada</p>
                  <p className="text-sm">
                    Crie a primeira associação usando o formulário acima
                  </p>
                </div>
              ) : (
                associations.map((assoc, index) => (
                  <div
                    key={`${assoc.userId}-${assoc.clinicId}`}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      {/* Usuário */}
                      <div className="flex items-center gap-3">
                        {getRoleIcon(assoc.user.role)}
                        <div>
                          <div className="font-medium">{assoc.user.name}</div>
                          <div className="text-muted-foreground text-sm">
                            {assoc.user.email}
                          </div>
                        </div>
                        {getRoleBadge(assoc.user.role)}
                      </div>

                      {/* Seta */}
                      <div className="text-muted-foreground">→</div>

                      {/* Clínica */}
                      <div className="flex items-center gap-3">
                        <Building2 className="h-4 w-4 text-green-500" />
                        <div>
                          <div className="font-medium">{assoc.clinic.name}</div>
                          {assoc.clinic.description && (
                            <div className="text-muted-foreground text-sm">
                              {assoc.clinic.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Ações */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleRemoveAssociation(assoc.userId, assoc.clinicId)
                      }
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-700"
                    >
                      {isLoading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      <Unlink className="mr-2 h-4 w-4" />
                      Remover
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Resumo */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">{users.length}</div>
                  <div className="text-muted-foreground text-sm">
                    Usuários cadastrados
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{clinics.length}</div>
                  <div className="text-muted-foreground text-sm">
                    Clínicas cadastradas
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-purple-500" />
                <div>
                  <div className="text-2xl font-bold">
                    {associations.length}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    Associações ativas
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
