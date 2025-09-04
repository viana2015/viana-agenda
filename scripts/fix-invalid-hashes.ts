/**
 * Script para corrigir hashes de senha inválidos no banco de dados
 *
 * Problema: Alguns usuários têm hashes em formato hex (161 chars) ao invés de bcrypt (60 chars)
 * Isso causa o erro: "hex string expected, got undefined" no Better Auth
 *
 * Solução: Converte hashes inválidos para bcrypt com senha temporária
 *
 * Execute com: npx tsx scripts/fix-invalid-hashes.ts
 */

import { db } from "../src/db";
import { accountsTables } from "../src/db/schema";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";

async function fixInvalidHashes() {
  console.log("🔧 Corrigindo hashes inválidos no banco...");

  try {
    // Buscar todas as contas credential
    const credentialAccounts = await db.query.accountsTables.findMany({
      where: (accounts, { eq }) => eq(accounts.providerId, "credential"),
    });

    console.log(`📊 Total de contas credential: ${credentialAccounts.length}`);

    let fixedCount = 0;
    let validCount = 0;
    let skippedCount = 0;

    for (const account of credentialAccounts) {
      if (!account.password) {
        console.log(`⚠️  Conta sem senha: ${account.userId}`);
        skippedCount++;
        continue;
      }

      // Verificar se é hash bcrypt válido
      const isBcryptHash =
        account.password.startsWith("$2b$") ||
        account.password.startsWith("$2a$");

      if (isBcryptHash) {
        validCount++;
        console.log(
          `✅ Hash válido: ${account.userId} (${account.password.length} chars)`,
        );
      } else {
        console.log(
          `❌ Hash inválido: ${account.userId} (${account.password.length} chars)`,
        );
        console.log(`   Formato: ${account.password.substring(0, 20)}...`);

        // Buscar o usuário para pegar o email
        const user = await db.query.usersTables.findFirst({
          where: (users, { eq }) => eq(users.id, account.userId),
        });

        if (user) {
          console.log(`   Usuário: ${user.name} (${user.email})`);

          // Senha padrão temporária
          const tempPassword = "tempPassword123!";
          const newHashedPassword = await hash(tempPassword, 12);

          // Atualizar o hash da senha
          await db
            .update(accountsTables)
            .set({
              password: newHashedPassword,
              updatedAt: new Date(),
            })
            .where(eq(accountsTables.id, account.id));

          console.log(
            `   ✅ Hash corrigido! Nova senha temporária: ${tempPassword}`,
          );
          fixedCount++;
        } else {
          console.log(
            `   ⚠️  Usuário não encontrado para conta: ${account.userId}`,
          );
          skippedCount++;
        }
      }
    }

    console.log(`\n📊 Resumo:`);
    console.log(`   ✅ Hashes válidos: ${validCount}`);
    console.log(`   🔧 Hashes corrigidos: ${fixedCount}`);
    console.log(`   ⚠️  Contas ignoradas: ${skippedCount}`);

    if (fixedCount > 0) {
      console.log(`\n🔑 IMPORTANTE:`);
      console.log(
        `   ${fixedCount} usuários agora têm a senha temporária: tempPassword123!`,
      );
      console.log(`   Eles devem alterar a senha após o primeiro login.`);
      console.log(`   O login agora deve funcionar normalmente.`);
    } else {
      console.log(`\n✅ Nenhum hash precisou ser corrigido!`);
    }
  } catch (error) {
    console.error("❌ Erro:", error);
  } finally {
    process.exit(0);
  }
}

fixInvalidHashes();
