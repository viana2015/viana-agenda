"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

import { db } from "@/db";
import { patientsTable } from "@/db/schema";
import { requireAdminClinicAccess } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";

const deletePatientSchema = z.object({
  id: z.string().uuid(),
});

export const deletePatient = actionClient
  .schema(deletePatientSchema)
  .action(async ({ parsedInput: { id } }) => {
    // Verifica se o usuário é admin e tem acesso à clínica
    const user = await requireAdminClinicAccess();

    if (!user.clinic?.id) {
      throw new Error("Clínica não encontrada");
    }

    // Verifica se o paciente pertence à clínica do usuário
    const patient = await db.query.patientsTable.findFirst({
      where: eq(patientsTable.id, id),
    });

    if (!patient) {
      throw new Error("Paciente não encontrado");
    }

    if (patient.clinicId !== user.clinic.id) {
      throw new Error("Não autorizado - paciente não pertence à sua clínica");
    }

    await db.delete(patientsTable).where(eq(patientsTable.id, id));

    revalidatePath("/patients");

    return { success: "Paciente deletado com sucesso" };
  });
