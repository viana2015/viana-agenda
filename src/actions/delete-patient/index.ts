"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import z from "zod";

import { db } from "@/db";
import { patientsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { actionClient } from "@/lib/safe-action";

const deletePatientSchema = z.object({
  id: z.string().uuid(),
});

export const deletePatient = actionClient
  .schema(deletePatientSchema)
  .action(async ({ parsedInput: { id } }) => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      throw new Error("Não autorizado");
    }

    if (!session?.user.clinic?.id) {
      throw new Error("Clínica não encontrada");
    }

    await db
      .delete(patientsTable)
      .where(
        eq(patientsTable.id, id) &&
          eq(patientsTable.clinicId, session?.user.clinic?.id),
      );

    revalidatePath("/patients");
  });
