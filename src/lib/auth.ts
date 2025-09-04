import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { customSession } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { hash, compare } from "bcryptjs";

import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: false,
    schema: {
      user: schema.usersTables,
      session: schema.sessionsTables,
      account: schema.accountsTables,
      verification: schema.verificationsTables,
    },
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    customSession(async ({ user, session }) => {
      // Buscar o usuário atualizado do banco de dados para garantir que temos a role correta
      const currentUser = await db.query.usersTables.findFirst({
        where: eq(schema.usersTables.id, user.id),
      });

      const clinics = await db.query.usersToClinicsTable.findMany({
        where: eq(schema.usersToClinicsTable.userId, user.id),
        with: {
          clinic: true,
        },
      });
      // TODO: Se precisa de mais de uma clínica, precisa alterar o código para retornar todas as clínicas
      // ex: const clinic = clinics.map((clinic) => clinic.clinic);
      const clinic = clinics?.[0];
      return {
        ...session,
        user: {
          ...user,
          role: currentUser?.role || "user", // Usar a role do banco de dados
          clinic: clinic?.clinicId
            ? {
                id: clinic?.clinicId,
                name: clinic?.clinic?.name,
              }
            : undefined,
        },
      };
    }),
  ],

  emailAndPassword: {
    enabled: true,
    password: {
      hash: async (password: string) => {
        return await hash(password, 12);
      },
      verify: async ({
        password,
        hash: passwordHash,
      }: {
        password: string;
        hash: string;
      }) => {
        return await compare(password, passwordHash);
      },
    },
  },
});
