import { auth } from "@/auth";
import { db } from "@/server/db";
import { UserRole } from "@prisma/client";
import { apiError } from "@/server/http";

export interface AuthenticatedActor {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

/**
 * Verifies the current session and rechecks active status & role in the database.
 */
export async function getVerifiedActor(): Promise<AuthenticatedActor | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, name: true, role: true, active: true },
  });

  if (!user || !user.active) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function requireAuth(): Promise<
  { actor: AuthenticatedActor; errorResponse?: never } | { actor?: never; errorResponse: ReturnType<typeof apiError> }
> {
  const actor = await getVerifiedActor();
  if (!actor) {
    return { errorResponse: apiError("UNAUTHORIZED", "Authentication required", 401) };
  }
  return { actor };
}

export async function requireOwner(): Promise<
  { actor: AuthenticatedActor; errorResponse?: never } | { actor?: never; errorResponse: ReturnType<typeof apiError> }
> {
  const actor = await getVerifiedActor();
  if (!actor) {
    return { errorResponse: apiError("UNAUTHORIZED", "Authentication required", 401) };
  }
  if (actor.role !== UserRole.OWNER) {
    return { errorResponse: apiError("FORBIDDEN", "Owner permission required", 403) };
  }
  return { actor };
}
