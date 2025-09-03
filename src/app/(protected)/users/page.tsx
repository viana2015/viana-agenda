import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  PageActions,
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { db } from "@/db";
import { usersTables, usersToClinicsTable } from "@/db/schema";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";

import { UsersDataTable } from "./components/users-data-table";
import { InviteUserButton } from "./components/invite-user-button";
import { AdminDashboard } from "./components/admin-dashboard";

const UsersPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/authentication");
  }

  // Verifica se o usuário é admin
  try {
    await requireAdmin();
  } catch (error) {
    redirect("/dashboard");
  }
  // Verifica se a clínica existe
  if (!session.user.clinic?.id) {
    redirect("/clinic-form");
  }

  // Busca todos os usuários da clínica
  const users = await db.query.usersToClinicsTable.findMany({
    where: eq(usersToClinicsTable.clinicId, session.user.clinic.id),
    with: {
      user: true,
    },
  });

  const usersData = users.map((userToClinic) => ({
    ...userToClinic.user,
    joinedAt: userToClinic.createdAt,
  }));

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Gerenciar Usuários</PageTitle>
          <PageDescription>
            Gerencie usuários, permissões e convites da sua clínica
          </PageDescription>
        </PageHeaderContent>
        <PageActions>
          <InviteUserButton />
        </PageActions>
      </PageHeader>
      <PageContent>
        <AdminDashboard users={usersData} />
        <UsersDataTable users={usersData} />
      </PageContent>
    </PageContainer>
  );
};

export default UsersPage;
