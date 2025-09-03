import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export type UserRole = "admin" | "user";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  clinic?: {
    id: string;
    name: string;
  };
}

/**
 * Verifica se o usuário tem uma role específica
 */
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  if (requiredRole === "admin") {
    return userRole === "admin";
  }
  return true; // Qualquer usuário pode ter role 'user'
}

/**
 * Verifica se o usuário é administrador
 */
export function isAdmin(userRole: UserRole): boolean {
  return userRole === "admin";
}

/**
 * Middleware para verificar se o usuário está autenticado
 */
export async function requireAuth(): Promise<SessionUser> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Não autorizado - usuário não autenticado");
  }

  return session.user as SessionUser;
}

/**
 * Middleware para verificar se o usuário tem uma role específica
 */
export async function requireRole(
  requiredRole: UserRole,
): Promise<SessionUser> {
  const user = await requireAuth();

  if (!hasRole(user.role, requiredRole)) {
    throw new Error(`Não autorizado - role '${requiredRole}' necessária`);
  }

  return user;
}

/**
 * Middleware para verificar se o usuário é administrador
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth();

  if (!isAdmin(user.role)) {
    throw new Error(
      "Não autorizado - apenas administradores podem realizar esta ação",
    );
  }

  return user;
}

/**
 * Verifica se o usuário pertence à clínica especificada
 */
export function belongsToClinic(user: SessionUser, clinicId: string): boolean {
  return user.clinic?.id === clinicId;
}

/**
 * Middleware para verificar se o usuário pertence à clínica
 */
export async function requireClinicAccess(
  clinicId?: string,
): Promise<SessionUser> {
  const user = await requireAuth();

  if (!user.clinic?.id) {
    throw new Error("Usuário não possui clínica associada");
  }

  if (clinicId && !belongsToClinic(user, clinicId)) {
    throw new Error("Não autorizado - acesso negado para esta clínica");
  }

  return user;
}

/**
 * Middleware combinado: verifica autenticação, role de admin e acesso à clínica
 */
export async function requireAdminClinicAccess(
  clinicId?: string,
): Promise<SessionUser> {
  const user = await requireAdmin();

  if (clinicId && user.clinic?.id && !belongsToClinic(user, clinicId)) {
    throw new Error("Não autorizado - acesso negado para esta clínica");
  }

  return user;
}
