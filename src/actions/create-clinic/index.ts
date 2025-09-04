"use server";

import { headers } from "next/headers";

import { db } from "@/db";
import { clinicsTable, usersToClinicsTable } from "@/db/schema";
import { auth } from "@/lib/auth";

export const createCLinic = async (name: string) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Não autorizado");
  }

  console.log("🔍 Debug createCLinic:");
  console.log("   User ID:", session.user.id);
  console.log("   User ID type:", typeof session.user.id);
  console.log("   Clinic name:", name);

  try {
    // Cria o clínica
    const [clinic] = await db.insert(clinicsTable).values({ name }).returning();
    console.log("   Clinic created:", clinic.id);

    // Associo o usuário logado a clinica criada pelo mesmo.
    await db.insert(usersToClinicsTable).values({
      userId: session.user.id,
      clinicId: clinic.id,
    });
    console.log("   Association created successfully");

    return clinic;
  } catch (error) {
    console.error("❌ Error in createCLinic:", error);
    throw error;
  }
};
