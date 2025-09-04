"use server";

import { db } from "@/db";
import { usersTables, accountsTables } from "@/db/schema";
import { requireRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";
import { hash } from "bcryptjs";
import { randomUUID } from "crypto";

const registerUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(50),
  email: z.string().trim().email("Email inválido"),
  password: z.string().trim().min(8, "Senha deve ter pelo menos 8 caracteres"),
  role: z.enum(["super_admin", "clinic_admin", "user"]),
});

export const registerUser = actionClient
  .schema(registerUserSchema)
  .action(async ({ parsedInput }) => {
    // Apenas super_admin pode cadastrar usuários
    await requireRole("super_admin");

    const { name, email, password, role } = parsedInput;

    // Verificar se usuário já existe
    const existingUser = await db.query.usersTables.findFirst({
      where: (users, { eq }) => eq(users.email, email),
    });

    if (existingUser) {
      throw new Error("Email já cadastrado no sistema");
    }

    // Hash da senha
    const hashedPassword = await hash(password, 12);

    // Gerar ID único para o usuário
    const userId = randomUUID();

    // Criar usuário (sem password)
    const [newUser] = await db
      .insert(usersTables)
      .values({
        id: userId,
        name,
        email,
        role,
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    // Criar conta com senha (Better Auth)
    await db.insert(accountsTables).values({
      id: randomUUID(),
      accountId: newUser.id,
      providerId: "credential", // Provider para login com email/senha
      userId: newUser.id,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const roleLabels = {
      super_admin: "Super Administrador",
      clinic_admin: "Administrador da Clínica",
      user: "Funcionário",
    };

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
      message: `Usuário ${newUser.name} cadastrado como ${roleLabels[role]} com sucesso`,
    };
  });
