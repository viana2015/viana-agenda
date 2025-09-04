"use server";

import { db } from "@/db";
import { requireRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";

export const getClinics = actionClient.schema(z.object({})).action(async () => {
  // Apenas super_admin pode ver todas as clínicas
  await requireRole("super_admin");

  // Buscar todas as clínicas
  const clinics = await db.query.clinicsTable.findMany({
    orderBy: (clinics, { desc }) => [desc(clinics.createdAt)],
  });

  return {
    success: true,
    clinics: clinics.map((clinic) => ({
      id: clinic.id,
      name: clinic.name,
      description: clinic.description,
      createdAt: clinic.createdAt,
    })),
  };
});
