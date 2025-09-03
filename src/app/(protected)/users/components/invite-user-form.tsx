"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Shield, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Textarea } from "@/components/ui/textarea";

const inviteUserSchema = z.object({
  email: z.string().email("Email inválido"),
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  role: z.enum(["admin", "user"]),
  message: z.string().optional(),
});

type InviteUserFormData = z.infer<typeof inviteUserSchema>;

interface InviteUserFormProps {
  isOpen: boolean;
  onSuccess: () => void;
}

export function InviteUserForm({ isOpen, onSuccess }: InviteUserFormProps) {
  const form = useForm<InviteUserFormData>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      email: "",
      name: "",
      role: "user",
      message: "",
    },
  });

  const onSubmit = async (data: InviteUserFormData) => {
    try {
      // TODO: Implementar action para enviar convite
      console.log("Enviando convite:", data);

      // Simular envio
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success(`Convite enviado para ${data.email}`, {
        description:
          "O usuário receberá um email com instruções para se cadastrar.",
      });

      form.reset();
      onSuccess();
    } catch (error) {
      toast.error("Erro ao enviar convite", {
        description: "Tente novamente em alguns minutos.",
      });
    }
  };

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Convidar Novo Usuário
        </DialogTitle>
        <DialogDescription>
          Envie um convite para uma pessoa se juntar à sua clínica. Ela receberá
          um email com instruções para criar a conta.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome completo</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: João Silva" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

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
                  />
                </FormControl>
                <FormDescription>
                  O convite será enviado para este email
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nível de permissão</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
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
                          <div className="font-medium">Usuário</div>
                          <div className="text-muted-foreground text-xs">
                            Pode visualizar e editar dados
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="admin">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-red-500" />
                        <div>
                          <div className="font-medium">Administrador</div>
                          <div className="text-muted-foreground text-xs">
                            Acesso total, incluindo exclusão de dados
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

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mensagem personalizada (opcional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Adicione uma mensagem pessoal ao convite..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Esta mensagem será incluída no email de convite
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                form.reset();
                onSuccess();
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Enviar Convite
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
