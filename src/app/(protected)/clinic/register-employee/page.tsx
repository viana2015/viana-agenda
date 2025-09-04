"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2, UserPlus, ArrowLeft, Users, Building2 } from "lucide-react";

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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";
import { registerClinicUser } from "@/actions/register-clinic-user";

const registerEmployeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Nome deve conter pelo menos 2 caracteres" })
    .max(50),
  email: z.string().trim().email({ message: "Email inválido" }),
  password: z
    .string()
    .trim()
    .min(8, { message: "Senha deve conter pelo menos 8 caracteres" }),
});

type RegisterEmployeeFormData = z.infer<typeof registerEmployeeSchema>;

export default function RegisterEmployeePage() {
  const router = useRouter();
  const { isClinicAdmin, user } = usePermissions();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RegisterEmployeeFormData>({
    resolver: zodResolver(registerEmployeeSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  // Redirecionar se não for clinic admin
  if (!isClinicAdmin()) {
    router.push("/dashboard");
    return null;
  }

  const onSubmit = async (data: RegisterEmployeeFormData) => {
    setIsSubmitting(true);
    try {
      const result = await registerClinicUser(data);

      if (result?.data?.success) {
        toast.success(`Funcionário ${data.name} cadastrado com sucesso!`, {
          description: result.data.message,
          duration: 5000,
        });

        form.reset();
      }
    } catch (error: any) {
      toast.error("Erro ao cadastrar funcionário", {
        description: error.message || "Tente novamente em alguns minutos.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <UserPlus className="h-6 w-6 text-blue-600" />
              <h1 className="text-2xl font-bold tracking-tight">
                Cadastrar Funcionário
              </h1>
            </div>
            <p className="text-muted-foreground">
              Cadastre novos funcionários para sua clínica
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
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
                  Cadastrando para: {user?.clinic?.name}
                </h3>
                <p className="text-sm text-blue-700">
                  O funcionário será automaticamente associado à sua clínica
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Formulário */}
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Dados do Funcionário
            </CardTitle>
            <CardDescription>
              Preencha as informações para criar um novo funcionário
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Nome */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome completo</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: Ana Silva"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="ana@exemplo.com"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormDescription>
                        Este será o email de login do funcionário
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Senha */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha inicial</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormDescription>
                        Mínimo de 8 caracteres. O funcionário poderá alterar
                        depois
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Botões */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => form.reset()}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    Limpar
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    {isSubmitting && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    <UserPlus className="mr-2 h-4 w-4" />
                    Cadastrar Funcionário
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Informações adicionais */}
        <Card className="max-w-2xl border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 font-medium text-green-900">
                <Users className="h-4 w-4" />
                Permissões do funcionário
              </h3>
              <div className="space-y-2 text-sm text-green-700">
                <p>✅ Visualizar dados da clínica</p>
                <p>✅ Criar e editar pacientes, médicos e agendamentos</p>
                <p>❌ Excluir dados (apenas admins)</p>
                <p>❌ Gerenciar outros funcionários</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
