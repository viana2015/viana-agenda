/**
 * Script para criar o primeiro usuário administrador
 * Execute com: npx tsx scripts/create-admin.ts
 */

import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { usersTables } from "../src/db/schema";

async function createAdminUser() {
  // Substitua pelo email do usuário que deve ser admin
  const adminEmail = process.env.ADMIN_EMAIL || "admin@exemplo.com";

  console.log(`🔍 Procurando usuário com email: ${adminEmail}`);

  try {
    // Busca o usuário pelo email
    const user = await db.query.usersTables.findFirst({
      where: eq(usersTables.email, adminEmail),
    });

    if (!user) {
      console.log("❌ Usuário não encontrado!");
      console.log(
        "📝 Certifique-se de que o usuário já está cadastrado no sistema.",
      );
      console.log(
        "💡 Dica: Faça login uma vez para criar o usuário, depois execute este script.",
      );
      return;
    }

    if (user.role === "admin") {
      console.log("✅ Usuário já é administrador!");
      return;
    }

    // Atualiza o role para admin
    await db
      .update(usersTables)
      .set({
        role: "admin",
        updatedAt: new Date(),
      })
      .where(eq(usersTables.id, user.id));

    console.log("🎉 Sucesso! Usuário promovido para administrador:");
    console.log(`   Nome: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: admin`);
  } catch (error) {
    console.error("❌ Erro ao criar admin:", error);
  } finally {
    process.exit(0);
  }
}

// Executa o script
createAdminUser();
