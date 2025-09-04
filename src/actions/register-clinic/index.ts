"use server";

import { db } from "@/db";
import { clinicsTable } from "@/db/schema";
import { requireRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";

const registerClinicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100),
  description: z.string().trim().optional(),
});

export const registerClinic = actionClient
  .schema(registerClinicSchema)
  .action(async ({ parsedInput }) => {
    // Apenas super_admin pode cadastrar clínicas
    await requireRole("super_admin");

    const { name, description } = parsedInput;

    // Verificar se clínica já existe
    const existingClinic = await db.query.clinicsTable.findFirst({
      where: (clinics, { eq }) => eq(clinics.name, name),
    });

    if (existingClinic) {
      throw new Error("Já existe uma clínica com este nome");
    }

    // Criar clínica
    const [newClinic] = await db
      .insert(clinicsTable)
      .values({
        name,
        description,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return {
      success: true,
      clinic: {
        id: newClinic.id,
        name: newClinic.name,
        description: newClinic.description,
      },
    };
  });
