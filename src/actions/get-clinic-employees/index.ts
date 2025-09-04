"use server";

import { db } from "@/db";
import { requireAuth } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";

export const getClinicEmployees = actionClient
  .schema(z.object({}))
  .action(async () => {
    // Verificar se usuário está autenticado e tem clínica
    const currentUser = await requireAuth();

    if (currentUser.role !== "clinic_admin") {
      throw new Error(
        "Apenas administradores de clínica podem ver funcionários",
      );
    }

    if (!currentUser.clinic?.id) {
      throw new Error("Usuário não possui clínica associada");
    }

    // Buscar todos os funcionários da clínica
    const employeesAssociations = await db.query.usersToClinicsTable.findMany({
      where: (associations, { eq }) =>
        eq(associations.clinicId, currentUser.clinic.id),
      with: {
        user: true,
      },
      orderBy: (associations, { desc }) => [desc(associations.createdAt)],
    });

    // Filtrar apenas usuários com role "user" (funcionários)
    const employees = employeesAssociations
      .filter((assoc) => assoc.user.role === "user")
      .map((assoc) => ({
        id: assoc.user.id,
        name: assoc.user.name,
        email: assoc.user.email,
        role: assoc.user.role,
        emailVerified: assoc.user.emailVerified,
        createdAt: assoc.user.createdAt,
        updatedAt: assoc.user.updatedAt,
        associatedAt: assoc.createdAt, // Data em que foi associado à clínica
      }));

    return {
      success: true,
      employees,
      clinic: {
        id: currentUser.clinic.id,
        name: currentUser.clinic.name,
      },
      totalEmployees: employees.length,
      verifiedEmployees: employees.filter((emp) => emp.emailVerified).length,
    };
  });
