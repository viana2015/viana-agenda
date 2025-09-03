"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

import { db } from "@/db";
import { appointmentsTable } from "@/db/schema";
import { requireAdminClinicAccess } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";

const deleteAppointmentSchema = z.object({
  id: z.string().uuid(),
});

export const deleteAppointment = actionClient
  .schema(deleteAppointmentSchema)
  .action(async ({ parsedInput }) => {
    // Verifica se o usuário é admin e tem acesso à clínica
    const user = await requireAdminClinicAccess();

    if (!user.clinic?.id) {
      throw new Error("Clínica não encontrada");
    }

    // Verifica se o agendamento pertence à clínica do usuário
    const appointment = await db.query.appointmentsTable.findFirst({
      where: eq(appointmentsTable.id, parsedInput.id),
    });

    if (!appointment) {
      throw new Error("Agendamento não encontrado");
    }

    if (appointment.clinicId !== user.clinic.id) {
      throw new Error(
        "Não autorizado - agendamento não pertence à sua clínica",
      );
    }

    await db
      .delete(appointmentsTable)
      .where(eq(appointmentsTable.id, parsedInput.id));

    revalidatePath("/appointments");

    return { success: "Agendamento deletado com sucesso" };
  });
