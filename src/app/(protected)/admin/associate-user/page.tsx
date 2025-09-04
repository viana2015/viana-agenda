"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2, Link2, ArrowLeft, User, Building2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";

const associateUserSchema = z.object({
  userId: z.string().min(1, { message: "Selecione um usuário" }),
  clinicId: z.string().min(1, { message: "Selecione uma clínica" }),
  role: z.enum(["clinic_admin", "user"]),
});

type AssociateUserFormData = z.infer<typeof associateUserSchema>;

// Mock data - substituir por dados reais da API
const mockUsers = [
  {
    id: "1",
    name: "Dr. João Silva",
    email: "joao@email.com",
    currentRole: "user",
  },
  {
    id: "2",
    name: "Dra. Maria Santos",
    email: "maria@email.com",
    currentRole: "user",
  },
  {
    id: "3",
    name: "Carlos Admin",
    email: "carlos@email.com",
    currentRole: "clinic_admin",
  },
];

const mockClinics = [
  { id: "1", name: "Clínica São José" },
  { id: "2", name: "Clínica Central" },
  { id: "3", name: "Clínica Norte" },
];

export default function AssociateUserPage() {
  const router = useRouter();
  const { isSuperAdmin } = usePermissions();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AssociateUserFormData>({
    resolver: zodResolver(associateUserSchema),
    defaultValues: {
      userId: "",
      clinicId: "",
      role: "user",
    },
  });

  // Redirecionar se não for super admin
  if (!isSuperAdmin()) {
    router.push("/dashboard");
    return null;
  }

  const onSubmit = async (data: AssociateUserFormData) => {
    setIsSubmitting(true);
    try {
      // TODO: Implementar action para associar usuário à clínica
      console.log("Associando usuário à clínica:", data);

      const selectedUser = mockUsers.find((u) => u.id === data.userId);
      const selectedClinic = mockClinics.find((c) => c.id === data.clinicId);

      // Simular associação
      await new Promise((resolve) => setTimeout(resolve, 1500));

      toast.success("Associação realizada com sucesso!", {
        description: `${selectedUser?.name} foi associado à ${selectedClinic?.name} como ${data.role === "clinic_admin" ? "Administrador" : "Funcionário"}`,
        duration: 5000,
      });

      form.reset();
      router.push("/admin/manage-associations");
    } catch (error) {
      toast.error("Erro ao associar usuário", {
        description: "Tente novamente em alguns minutos.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Associar Usuário à Clínica
            </h1>
            <p className="text-muted-foreground">
              Vincule um usuário a uma clínica específica
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="h-5 w-5" />
                Dados da Associação
              </CardTitle>
              <CardDescription>
                Selecione o usuário, a clínica e defina o papel do usuário na
                clínica
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <FormField
                    control={form.control}
                    name="userId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          Usuário
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione um usuário" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {mockUsers.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                <div className="flex flex-col">
                                  <span className="font-medium">
                                    {user.name}
                                  </span>
                                  <span className="text-muted-foreground text-sm">
                                    {user.email}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clinicId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          Clínica
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione uma clínica" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {mockClinics.map((clinic) => (
                              <SelectItem key={clinic.id} value={clinic.id}>
                                {clinic.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Papel na clínica</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o papel" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="user">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-500" />
                                <div>
                                  <div className="font-medium">Funcionário</div>
                                  <div className="text-muted-foreground text-xs">
                                    Trabalha na clínica
                                  </div>
                                </div>
                              </div>
                            </SelectItem>
                            <SelectItem value="clinic_admin">
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-green-500" />
                                <div>
                                  <div className="font-medium">
                                    Administrador da Clínica
                                  </div>
                                  <div className="text-muted-foreground text-xs">
                                    Gerencia a clínica e seus funcionários
                                  </div>
                                </div>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <h4 className="mb-2 font-medium text-blue-900">
                      ℹ️ Informação
                    </h4>
                    <p className="text-sm text-blue-700">
                      <strong>Administrador da Clínica:</strong> Poderá
                      cadastrar novos funcionários, gerenciar médicos, pacientes
                      e agendamentos da clínica.
                    </p>
                    <p className="mt-2 text-sm text-blue-700">
                      <strong>Funcionário:</strong> Terá acesso limitado às
                      funcionalidades da clínica.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1"
                    >
                      {isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Associar Usuário
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.back()}
                      disabled={isSubmitting}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
