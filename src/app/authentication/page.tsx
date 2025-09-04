import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import LoginForm from "./components/login-form";

const LoginPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session?.user) {
    redirect("/dashboard");
  }
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-blue-900">
            Dr. Agenda
          </h1>
          <p className="text-gray-600">Sistema de Gestão de Clínicas</p>
        </div>

        {/* Login Form */}
        <LoginForm />

        {/* Info Card */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="space-y-2 text-center">
              <CardTitle className="text-sm font-medium text-blue-900">
                Precisa de acesso ao sistema?
              </CardTitle>
              <CardDescription className="text-xs text-blue-700">
                Entre em contato com o administrador da sua clínica ou com o
                Super Admin para criar sua conta.
              </CardDescription>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
