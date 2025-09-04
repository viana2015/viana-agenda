/**
 * Script para debugar criação de clínica
 */

import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import {
  usersTables,
  clinicsTable,
  usersToClinicsTable,
} from "../src/db/schema";

async function debugClinicCreation() {
  const adminEmail = "cristaino.gviana@hotmail.com";

  console.log(`🔍 Debugando criação de clínica para: ${adminEmail}`);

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
    console.log(`   Tipo do ID: ${typeof user.id}`);
    console.log(
      `   É UUID válido: ${/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id)}`,
    );

    // Tentar criar uma clínica de teste
    console.log("\n🏥 Tentando criar clínica de teste...");

    const [clinic] = await db
      .insert(clinicsTable)
      .values({
        name: "Clínica Teste Debug",
      })
      .returning();

    console.log(`✅ Clínica criada: ${clinic.id}`);
    console.log(`   Tipo do clinic.id: ${typeof clinic.id}`);

    // Tentar associar usuário à clínica
    console.log("\n🔗 Tentando associar usuário à clínica...");

    await db.insert(usersToClinicsTable).values({
      userId: user.id,
      clinicId: clinic.id,
    });

    console.log("✅ Associação criada com sucesso!");

    // Limpar dados de teste
    await db
      .delete(usersToClinicsTable)
      .where(eq(usersToClinicsTable.clinicId, clinic.id));
    await db.delete(clinicsTable).where(eq(clinicsTable.id, clinic.id));

    console.log("🧹 Dados de teste limpos!");
  } catch (error) {
    console.error("❌ Erro:", error);
  } finally {
    process.exit(0);
  }
}

debugClinicCreation();
