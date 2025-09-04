import { db } from "../src/db";
import { usersTables } from "../src/db/schema";
import { eq } from "drizzle-orm";

async function fixUserRoles() {
  console.log("🔄 Iniciando conversão de roles...");

  try {
    // Buscar usuários com role 'admin'
    const usersWithAdminRole = await db.query.usersTables.findMany({
      where: eq(usersTables.role, "admin" as any),
    });

    console.log(
      `📊 Encontrados ${usersWithAdminRole.length} usuários com role 'admin'`,
    );

    // Converter para 'super_admin'
    for (const user of usersWithAdminRole) {
      await db
        .update(usersTables)
        .set({ role: "super_admin" })
        .where(eq(usersTables.id, user.id));

      console.log(`✅ Convertido: ${user.name} (${user.email}) -> super_admin`);
    }

    console.log("🎉 Conversão concluída com sucesso!");
  } catch (error) {
    console.error("❌ Erro na conversão:", error);
    process.exit(1);
  }

  process.exit(0);
}

fixUserRoles();
