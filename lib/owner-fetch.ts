"use client";

import { supabase } from "./supabase";

export async function ownerFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session?.access_token) {
    throw new Error("Owner login required.");
  }

  const headers = new Headers(init.headers);

  headers.set(
    "Authorization",
    `Bearer ${data.session.access_token}`
  );

  return fetch(input, {
    ...init,
    headers,
    cache: "no-store"
  });
}
