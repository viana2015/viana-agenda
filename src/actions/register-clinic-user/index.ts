"use server";

import { db } from "@/db";
import { usersTables, usersToClinicsTable, accountsTables } from "@/db/schema";
import { requireAuth } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";
import { hash } from "bcryptjs";
import { randomUUID } from "crypto";

const registerClinicUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(50),
  email: z.string().trim().email("Email inválido"),
  password: z.string().trim().min(8, "Senha deve ter pelo menos 8 caracteres"),
});

export const registerClinicUser = actionClient
  .schema(registerClinicUserSchema)
  .action(async ({ parsedInput }) => {
    // Verificar se usuário está autenticado e tem clínica
    const currentUser = await requireAuth();

    if (currentUser.role !== "clinic_admin") {
      throw new Error(
        "Apenas administradores de clínica podem cadastrar funcionários",
      );
    }

    if (!currentUser.clinic?.id) {
      throw new Error("Usuário não possui clínica associada");
    }

    const { name, email, password } = parsedInput;

    // Verificar se usuário já existe
    const existingUser = await db.query.usersTables.findFirst({
      where: (users, { eq }) => eq(users.email, email),
    });

    if (existingUser) {
      throw new Error("Email já cadastrado no sistema");
    }

    // Hash da senha
    const hashedPassword = await hash(password, 12);

    // Criar usuário com role 'user' (funcionário)
    const [newUser] = await db
      .insert(usersTables)
      .values({
        id: randomUUID(),
        name,
        email,
        role: "user", // Sempre funcionário
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    // Criar conta com senha (Better Auth)
    await db.insert(accountsTables).values({
      id: randomUUID(),
      accountId: newUser.id,
      providerId: "credential",
      userId: newUser.id,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Associar automaticamente à clínica do admin
    await db.insert(usersToClinicsTable).values({
      userId: newUser.id,
      clinicId: currentUser.clinic.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
      message: `Funcionário ${newUser.name} cadastrado e associado à clínica ${currentUser.clinic.name}`,
    };
  });
