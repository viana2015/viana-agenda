import { db } from "../src/db";
import { usersTables } from "../src/db/schema";
import { eq } from "drizzle-orm";

async function promoteToSuperAdmin() {
  const email = process.argv[2];

  if (!email) {
    console.log("❌ Por favor, forneça o email do usuário:");
    console.log(
      "   npx tsx scripts/promote-to-super-admin.ts SEU_EMAIL@exemplo.com",
    );
    process.exit(1);
  }

  console.log(`🔄 Promovendo usuário ${email} para super_admin...`);

  try {
    // Buscar usuário pelo email
    const user = await db.query.usersTables.findFirst({
      where: eq(usersTables.email, email),
    });

    if (!user) {
      console.log(`❌ Usuário com email ${email} não encontrado`);
      process.exit(1);
    }

    // Atualizar role para super_admin
    await db
      .update(usersTables)
      .set({
        role: "super_admin",
        updatedAt: new Date(),
      })
      .where(eq(usersTables.id, user.id));

    console.log(
      `✅ Usuário ${user.name} (${user.email}) promovido para super_admin com sucesso!`,
    );
    console.log("🔄 Faça logout e login novamente para aplicar as mudanças.");
  } catch (error) {
    console.error("❌ Erro ao promover usuário:", error);
    process.exit(1);
  }

  process.exit(0);
}

promoteToSuperAdmin();
