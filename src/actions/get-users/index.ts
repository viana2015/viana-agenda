"use server";

import { db } from "@/db";
import { requireRole } from "@/lib/permissions";
import { actionClient } from "@/lib/safe-action";
import { z } from "zod";

export const getUsers = actionClient.schema(z.object({})).action(async () => {
  // Apenas super_admin pode ver todos os usuários
  await requireRole("super_admin");

  // Buscar todos os usuários
  const users = await db.query.usersTables.findMany({
    orderBy: (users, { desc }) => [desc(users.createdAt)],
  });

  return {
    success: true,
    users: users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })),
  };
});
