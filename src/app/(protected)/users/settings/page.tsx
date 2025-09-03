import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  PageContainer,
  PageContent,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/components/ui/page-container";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";

import { UserSettingsPanel } from "../components/user-settings-panel";

const UserSettingsPage = async () => {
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

  return (
    <PageContainer>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>Configurações de Usuários</PageTitle>
          <PageDescription>
            Configure políticas de segurança, convites e notificações para
            gerenciamento de usuários
          </PageDescription>
        </PageHeaderContent>
      </PageHeader>
      <PageContent>
        <UserSettingsPanel />
      </PageContent>
    </PageContainer>
  );
};

export default UserSettingsPage;
