/**
 * Script para debugar o usuário e limpar sessões
 */

import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { usersTables, sessionsTables } from "../src/db/schema";

async function debugUser() {
  const adminEmail = "cristiano.gvianati@gmail.com";

  console.log(`🔍 Verificando usuário: ${adminEmail}`);

  try {
    // Busca o usuário
    const user = await db.query.usersTables.findFirst({
      where: eq(usersTables.email, adminEmail),
    });

    if (!user) {
      console.log("❌ Usuário não encontrado!");
      return;
    }

    console.log("📋 Dados do usuário:");
    console.log(`   ID: ${user.id}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Email verificado: ${user.emailVerified}`);

    // Limpar todas as sessões do usuário para forçar novo login
    const deletedSessions = await db
      .delete(sessionsTables)
      .where(eq(sessionsTables.userId, user.id));

    console.log("🧹 Sessões limpas! Faça logout e login novamente.");
    console.log(
      "💡 Isso forçará a criação de uma nova sessão com os dados atualizados.",
    );
  } catch (error) {
    console.error("❌ Erro:", error);
  } finally {
    process.exit(0);
  }
}

debugUser();
