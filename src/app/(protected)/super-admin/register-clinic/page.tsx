"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2, Building2, ArrowLeft, Plus } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { PageContainer } from "@/components/ui/page-container";
import { usePermissions } from "@/hooks/use-permissions";
import { registerClinic } from "@/actions/register-clinic";

const registerClinicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Nome deve conter pelo menos 2 caracteres" })
    .max(100),
  description: z.string().trim().optional(),
});

type RegisterClinicFormData = z.infer<typeof registerClinicSchema>;

export default function RegisterClinicPage() {
  const router = useRouter();
  const { isSuperAdmin } = usePermissions();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RegisterClinicFormData>({
    resolver: zodResolver(registerClinicSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Redirecionar se não for super admin
  if (!isSuperAdmin()) {
    router.push("/dashboard");
    return null;
  }

  const onSubmit = async (data: RegisterClinicFormData) => {
    setIsSubmitting(true);
    try {
      const result = await registerClinic(data);

      if (result?.data?.success) {
        toast.success(`Clínica ${data.name} cadastrada com sucesso!`, {
          description: "Agora você pode associar usuários a esta clínica",
          duration: 5000,
        });

        form.reset();
        // Redirecionar para página de associação
        router.push("/super-admin/manage-associations");
      }
    } catch (error: any) {
      toast.error("Erro ao cadastrar clínica", {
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
              <Building2 className="h-6 w-6 text-green-600" />
              <h1 className="text-2xl font-bold tracking-tight">
                Cadastrar Clínica
              </h1>
            </div>
            <p className="text-muted-foreground">
              Cadastre novas clínicas no sistema (apenas Super Admin)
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
              <Building2 className="h-5 w-5" />
              Dados da Clínica
            </CardTitle>
            <CardDescription>
              Preencha as informações para criar uma nova clínica no sistema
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
                      <FormLabel>Nome da clínica</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ex: Clínica Central"
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormDescription>
                        Nome único que identificará a clínica no sistema
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Descrição */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição (opcional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Descrição sobre a clínica, localização, especialidades..."
                          className="resize-none"
                          rows={4}
                          {...field}
                          disabled={isSubmitting}
                        />
                      </FormControl>
                      <FormDescription>
                        Informações adicionais sobre a clínica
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
                    <Plus className="mr-2 h-4 w-4" />
                    Cadastrar Clínica
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Info adicional */}
        <Card className="max-w-2xl border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-blue-100 p-2">
                <Building2 className="h-4 w-4 text-blue-600" />
              </div>
              <div className="space-y-1">
                <h3 className="font-medium text-blue-900">Próximos passos</h3>
                <p className="text-sm text-blue-700">
                  Após cadastrar a clínica, você poderá associar usuários a ela
                  na página de "Gerenciar Associações". Lembre-se de definir um
                  usuário como "clinic_admin" para que ele possa gerenciar os
                  funcionários da clínica.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
