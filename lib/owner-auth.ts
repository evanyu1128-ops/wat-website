import { createClient } from "@supabase/supabase-js";

export async function getOwnerClient(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7);

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    }
  );

  const { data: authData, error: authError } =
    await client.auth.getUser(token);

  if (authError || !authData.user) {
    return null;
  }

  const { data: owner, error: ownerError } = await client
    .from("wat_admin_users")
    .select("role,active")
    .eq("user_id", authData.user.id)
    .single();

  if (
    ownerError ||
    owner?.role !== "OWNER" ||
    !owner.active
  ) {
    return null;
  }

  return client;
}
