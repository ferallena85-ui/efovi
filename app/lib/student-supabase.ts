"use client";
import { createClient } from "@supabase/supabase-js";
let client:ReturnType<typeof createClient>|null=null;
export function studentSupabase(){if(!client)client=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{auth:{storageKey:"efovi-student-auth",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});return client}
