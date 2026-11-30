"use client";
import { useState } from "react";
import { professionalSupabase } from "../lib/professional-supabase";
export function ProfessionalLogoutButton(){const[busy,setBusy]=useState(false);async function logout(){setBusy(true);try{await fetch("/api/professional/session",{method:"DELETE"});await professionalSupabase().auth.signOut({scope:"local"})}finally{location.replace("/app/mi-panel/ingresar")}}return <button type="button" disabled={busy} onClick={()=>void logout()} className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-black text-violet-900 shadow-sm hover:bg-violet-50 disabled:opacity-60">{busy?"Saliendo...":"Cerrar sesión"}</button>}
