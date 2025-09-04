"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Search,
  Building2,
  Mail,
  Calendar,
  ArrowLeft,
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";
import { getClinicEmployees } from "@/actions/get-clinic-employees";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  associatedAt: Date;
};

type ClinicInfo = {
  id: string;
  name: string;
};

export default function ManageEmployeesPage() {
  const router = useRouter();
  const { isClinicAdmin, user } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [clinicInfo, setClinicInfo] = useState<ClinicInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [verifiedEmployees, setVerifiedEmployees] = useState(0);

  // Redirecionar se não for clinic admin
  if (!isClinicAdmin()) {
    router.push("/dashboard");
    return null;
  }

  // Carregar dados dos funcionários
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    setIsLoading(true);
    try {
      const result = await getClinicEmployees({});

      if (result?.data?.success) {
        setEmployees(result.data.employees);
        setClinicInfo(result.data.clinic);
        setTotalEmployees(result.data.totalEmployees);
        setVerifiedEmployees(result.data.verifiedEmployees);
      }
    } catch (error: any) {
      toast.error("Erro ao carregar funcionários", {
        description: error.message || "Tente recarregar a página",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredEmployees = employees.filter(
    (employee) =>
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Loading state
  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
            <p className="text-muted-foreground mt-2">
              Carregando funcionários...
            </p>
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
              <Users className="h-6 w-6 text-blue-600" />
              <h1 className="text-2xl font-bold tracking-tight">
                Gerenciar Funcionários
              </h1>
            </div>
            <p className="text-muted-foreground">
              Gerencie os funcionários da sua clínica
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={loadEmployees}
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

            <Button
              onClick={() => router.push("/clinic/register-employee")}
              className="flex items-center gap-2"
            >
              <UserPlus className="h-4 w-4" />
              Novo Funcionário
            </Button>
          </div>
        </div>

        {/* Info da Clínica */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-2">
                <Building2 className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-900">
                  Clínica: {clinicInfo?.name || user?.clinic?.name}
                </h3>
                <p className="text-sm text-blue-700">
                  {filteredEmployees.length} funcionário(s){" "}
                  {searchTerm ? "encontrado(s)" : "cadastrado(s)"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle>Funcionários</CardTitle>
            <CardDescription>
              Lista de todos os funcionários da sua clínica
            </CardDescription>
          </CardHeader>

          <CardContent>
            <div className="mb-6">
              <div className="relative max-w-sm">
                <Search className="text-muted-foreground absolute top-3 left-3 h-4 w-4" />
                <Input
                  placeholder="Buscar funcionários..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Lista de Funcionários */}
            <div className="space-y-4">
              {filteredEmployees.length === 0 ? (
                <div className="text-muted-foreground py-8 text-center">
                  <Users className="mx-auto mb-4 h-12 w-12 opacity-50" />
                  <p>Nenhum funcionário encontrado</p>
                  <Button
                    className="mt-4"
                    onClick={() => router.push("/clinic/register-employee")}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Cadastrar Primeiro Funcionário
                  </Button>
                </div>
              ) : (
                filteredEmployees.map((employee) => (
                  <div
                    key={employee.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <Avatar className="h-12 w-12">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-blue-100 text-blue-600">
                          {getInitials(employee.name)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{employee.name}</h3>
                          <Badge variant="secondary">Funcionário</Badge>
                        </div>

                        <div className="text-muted-foreground flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {employee.email}
                          </div>

                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Cadastrado{" "}
                            {formatDistanceToNow(new Date(employee.createdAt), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              employee.emailVerified ? "default" : "secondary"
                            }
                          >
                            {employee.emailVerified
                              ? "✓ Verificado"
                              : "⏳ Pendente"}
                          </Badge>

                          <span className="text-muted-foreground text-xs">
                            Associado à clínica{" "}
                            {formatDistanceToNow(
                              new Date(employee.associatedAt),
                              {
                                addSuffix: true,
                                locale: ptBR,
                              },
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="flex gap-2">
                      {!employee.emailVerified && (
                        <Button variant="outline" size="sm">
                          <Mail className="mr-2 h-4 w-4" />
                          Reenviar Convite
                        </Button>
                      )}

                      <Button variant="outline" size="sm">
                        Editar
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">{totalEmployees}</div>
                  <div className="text-muted-foreground text-sm">
                    Total de funcionários
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{verifiedEmployees}</div>
                  <div className="text-muted-foreground text-sm">
                    Emails verificados
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold">
                    {employees.length - verifiedEmployees}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    Pendentes de verificação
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
