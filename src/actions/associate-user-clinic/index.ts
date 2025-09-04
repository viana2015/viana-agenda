"use server";

import { db } from "@/db";
import { usersToClinicsTable } from "@/db/schema";
import { requireRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";

const associateUserClinicSchema = z.object({
  userId: z.string().min(1, "ID do usuário é obrigatório"),
  clinicId: z.string().min(1, "ID da clínica é obrigatório"),
});

export const associateUserClinic = actionClient
  .schema(associateUserClinicSchema)
  .action(async ({ parsedInput }) => {
    // Apenas super_admin pode fazer associações
    await requireRole("super_admin");

    const { userId, clinicId } = parsedInput;

    // Verificar se associação já existe
    const existingAssociation = await db.query.usersToClinicsTable.findFirst({
      where: (associations, { and, eq }) =>
        and(
          eq(associations.userId, userId),
          eq(associations.clinicId, clinicId),
        ),
    });

    if (existingAssociation) {
      throw new Error("Usuário já está associado a esta clínica");
    }

    // Criar associação
    await db.insert(usersToClinicsTable).values({
      userId,
      clinicId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return {
      success: true,
      message: "Usuário associado à clínica com sucesso",
    };
  });

const removeUserClinicAssociationSchema = z.object({
  userId: z.string().min(1, "ID do usuário é obrigatório"),
  clinicId: z.string().min(1, "ID da clínica é obrigatório"),
});

export const removeUserClinicAssociation = actionClient
  .schema(removeUserClinicAssociationSchema)
  .action(async ({ parsedInput }) => {
    // Apenas super_admin pode remover associações
    await requireRole("super_admin");

    const { userId, clinicId } = parsedInput;

    // Remover associação
    await db
      .delete(usersToClinicsTable)
      .where((associations, { and, eq }) =>
        and(
          eq(associations.userId, userId),
          eq(associations.clinicId, clinicId),
        ),
      );

    return {
      success: true,
      message: "Associação removida com sucesso",
    };
  });
