import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
export const professionalContextCookie="efovi_professional_context";
const lifetimeSeconds=60*60*12;
function secret(){const value=process.env.SUPABASE_SECRET_KEY;if(!value)throw new Error("SUPABASE_SECRET_KEY no está configurada.");return value}
function signature(payload:string){return createHmac("sha256",secret()).update(payload).digest("base64url")}
export function createProfessionalContext(userId:string){const expires=Math.floor(Date.now()/1000)+lifetimeSeconds,payload=`v1.${userId}.${expires}`;return `${payload}.${signature(payload)}`}
export function readProfessionalContext(request:Request){const raw=request.headers.get("cookie")?.split(";").map(value=>value.trim()).find(value=>value.startsWith(`${professionalContextCookie}=`))?.slice(professionalContextCookie.length+1);if(!raw)return null;const parts=decodeURIComponent(raw).split(".");if(parts.length!==4||parts[0]!=="v1")return null;const payload=parts.slice(0,3).join("."),expected=Buffer.from(signature(payload)),received=Buffer.from(parts[3]);if(expected.length!==received.length||!timingSafeEqual(expected,received))return null;if(!Number.isFinite(Number(parts[2]))||Number(parts[2])<=Math.floor(Date.now()/1000))return null;return parts[1]}
export function professionalCookieHeader(value:string){return `${professionalContextCookie}=${encodeURIComponent(value)}; Path=/api/professional; HttpOnly; SameSite=Lax; Max-Age=${lifetimeSeconds}${process.env.NODE_ENV==="production"?"; Secure":""}`}
export function clearProfessionalCookieHeader(){return `${professionalContextCookie}=; Path=/api/professional; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV==="production"?"; Secure":""}`}
