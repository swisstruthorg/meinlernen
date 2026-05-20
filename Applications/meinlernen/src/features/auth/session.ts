import { cookies } from "next/headers";

export const PARENT_SESSION_COOKIE = "meinlernen_parent_session";
const DEFAULT_PARENT_SESSION = "local-parent-session";

export type ParentSession = {
  sessionKey: string;
};

export async function getParentSession(): Promise<ParentSession> {
  const cookieStore = await cookies();
  const sessionKey = cookieStore.get(PARENT_SESSION_COOKIE)?.value ?? DEFAULT_PARENT_SESSION;

  return { sessionKey };
}
