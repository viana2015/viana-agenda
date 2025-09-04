"use server";

import { db } from "@/db";
import { requireRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";

export const getAssociations = actionClient
  .schema(z.object({}))
  .action(async () => {
    // Apenas super_admin pode ver todas as associações
    await requireRole("super_admin");

    // Buscar todas as associações com dados de usuário e clínica
    const associations = await db.query.usersToClinicsTable.findMany({
      with: {
        user: true,
        clinic: true,
      },
      orderBy: (associations, { desc }) => [desc(associations.createdAt)],
    });

    return {
      success: true,
      associations: associations.map((assoc) => ({
        userId: assoc.userId,
        clinicId: assoc.clinicId,
        user: {
          id: assoc.user.id,
          name: assoc.user.name,
          email: assoc.user.email,
          role: assoc.user.role,
        },
        clinic: {
          id: assoc.clinic.id,
          name: assoc.clinic.name,
          description: assoc.clinic.description,
        },
        createdAt: assoc.createdAt,
      })),
    };
  });
