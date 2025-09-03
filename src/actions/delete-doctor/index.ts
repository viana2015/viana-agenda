"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { doctorsTable } from "@/db/schema";
import { requireAdminClinicAccess } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";

export const deleteDoctor = actionClient
  .schema(
    z.object({
      id: z.string().uuid(),
    }),
  )
  .action(async ({ parsedInput }) => {
    // Verifica se o usuário é admin e tem acesso à clínica
    const user = await requireAdminClinicAccess();

    if (!user.clinic?.id) {
      throw new Error("Clínica não encontrada");
    }

    const doctor = await db.query.doctorsTable.findFirst({
      where: eq(doctorsTable.id, parsedInput.id),
    });

    if (!doctor) {
      throw new Error("Médico não encontrado");
    }

    if (doctor.clinicId !== user.clinic.id) {
      throw new Error("Não autorizado - médico não pertence à sua clínica");
    }

    await db.delete(doctorsTable).where(eq(doctorsTable.id, parsedInput.id));

    revalidatePath("/doctors");

    return { success: "Médico deletado com sucesso" };
  });
