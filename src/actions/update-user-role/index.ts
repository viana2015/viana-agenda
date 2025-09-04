"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { usersTables } from "@/db/schema";
import { requireAdmin, UserRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";

const updateUserRoleSchema = z.object({
  userId: z.string().min(1, "ID do usuário é obrigatório"),
  role: z.enum(["super_admin", "clinic_admin", "user"]),
});

export const updateUserRole = actionClient
  .schema(updateUserRoleSchema)
  .action(async ({ parsedInput: { userId, role } }) => {
    // Apenas administradores podem alterar roles
    const adminUser = await requireAdmin();

    // Verifica se o usuário existe
    const targetUser = await db.query.usersTables.findFirst({
      where: eq(usersTables.id, userId),
    });

    if (!targetUser) {
      throw new Error("Usuário não encontrado");
    }

    // Não permite que o admin altere seu próprio role (para evitar ficar sem admins)
    if (targetUser.id === adminUser.id) {
      throw new Error("Você não pode alterar seu próprio role");
    }

    // Atualiza o role do usuário
    await db
      .update(usersTables)
      .set({
        role: role as UserRole,
        updatedAt: new Date(),
      })
      .where(eq(usersTables.id, userId));

    revalidatePath("/users");
    revalidatePath("/dashboard");

    const roleLabels = {
      super_admin: "Super Administrador",
      clinic_admin: "Administrador da Clínica",
      user: "Funcionário",
    };

    return {
      success: `Role do usuário ${targetUser.name} alterado para ${roleLabels[role]} com sucesso`,
    };
  });
