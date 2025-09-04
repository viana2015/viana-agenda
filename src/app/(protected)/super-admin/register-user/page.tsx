"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2, User, Mail, Shield, ArrowLeft, UserPlus } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";
import { registerUser } from "@/actions/register-user";

const registerUserSchema = z.object({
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
  role: z.enum(["super_admin", "clinic_admin", "user"]),
});

type RegisterUserFormData = z.infer<typeof registerUserSchema>;

export default function RegisterUserPage() {
  const router = useRouter();
  const { isSuperAdmin } = usePermissions();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RegisterUserFormData>({
    resolver: zodResolver(registerUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "user",
    },
  });

  // Redirecionar se não for super admin
  if (!isSuperAdmin()) {
    router.push("/dashboard");
    return null;
  }

  const onSubmit = async (data: RegisterUserFormData) => {
    setIsSubmitting(true);
    try {
      const result = await registerUser(data);

      if (result?.data?.success) {
        toast.success(`Usuário ${data.name} cadastrado com sucesso!`, {
          description: `Email: ${data.email} | Role: ${data.role}`,
          duration: 5000,
        });

        form.reset();
      }
    } catch (error: any) {
      toast.error("Erro ao cadastrar usuário", {
        description: error.message || "Tente novamente em alguns minutos.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case "super_admin":
        return "Acesso total ao sistema, gerencia clínicas e usuários";
      case "clinic_admin":
        return "Administrador de clínica, gerencia funcionários da sua clínica";
      case "user":
        return "Funcionário da clínica, acesso limitado";
      default:
        return "";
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
                Cadastrar Usuário
              </h1>
            </div>
            <p className="text-muted-foreground">
              Cadastre novos usuários no sistema (apenas Super Admin)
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

        {/* Formulário */}
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Dados do Usuário
            </CardTitle>
            <CardDescription>
              Preencha as informações para criar um novo usuário no sistema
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
                          placeholder="Ex: João Silva"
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
                          placeholder="joao@exemplo.com"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormDescription>
                        Este será o email de login do usuário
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
                      <FormLabel>Senha</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormDescription>Mínimo de 8 caracteres</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Role */}
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nível de permissão</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={isSubmitting}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o nível de acesso" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="user">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-blue-500" />
                              <div>
                                <div className="font-medium">Funcionário</div>
                                <div className="text-muted-foreground text-xs">
                                  Acesso básico à clínica
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                          <SelectItem value="clinic_admin">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-orange-500" />
                              <div>
                                <div className="font-medium">
                                  Admin da Clínica
                                </div>
                                <div className="text-muted-foreground text-xs">
                                  Gerencia uma clínica específica
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                          <SelectItem value="super_admin">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-red-500" />
                              <div>
                                <div className="font-medium">Super Admin</div>
                                <div className="text-muted-foreground text-xs">
                                  Acesso total ao sistema
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        {getRoleDescription(field.value)}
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
                    Cadastrar Usuário
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
