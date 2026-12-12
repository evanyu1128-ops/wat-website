import { supabase } from "./supabase";

export async function ownerFetch(url: string): Promise<Response> {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session?.access_token) {
    throw new Error("Owner login required.");
  }

  return fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`
    },
    cache: "no-store"
  });
}
