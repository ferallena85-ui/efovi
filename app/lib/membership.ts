import "server-only";
import { adminCms } from "./supabase-cms";

export type MembershipSettings={name:string;price_amount:number;currency:string;consultation_discount_percent:number;benefits:string[];active:boolean};
export const defaultMembershipSettings:MembershipSettings={name:"Membresía EFOVI",price_amount:20000,currency:"ARS",consultation_discount_percent:25,benefits:["Acceso a todos los cursos publicados","Acceso a recursos y Parashot exclusivas","25% de descuento en consultas","Aula, progreso y certificados según cada curso"],active:true};

export async function getMembershipSettings(){
 const result=await adminCms().from("membership_plan_settings").select("name,price_amount,currency,consultation_discount_percent,benefits,active").eq("id",true).maybeSingle();
 if(result.error||!result.data)return defaultMembershipSettings;
 return {...defaultMembershipSettings,...result.data,price_amount:Number(result.data.price_amount),consultation_discount_percent:Number(result.data.consultation_discount_percent),benefits:Array.isArray(result.data.benefits)?result.data.benefits.map(String):defaultMembershipSettings.benefits};
}

export async function getActiveMembership(userId:string){
 const now=new Date().toISOString();
 const result=await adminCms().from("membership_subscriptions").select("*").eq("user_id",userId).eq("status","active").or(`expires_at.is.null,expires_at.gt.${now}`).order("started_at",{ascending:false}).limit(1).maybeSingle();
 return result.data??null;
}

export async function hasEfoviMembership(userId:string){
 const membership=await getActiveMembership(userId);
 return Boolean(membership&&["efovi","membership_courses","membership_complete"].includes(String(membership.plan_code)));
}

export function membershipStatus(status:string){
 const value=status.toLowerCase();
 if(["authorized","active"].includes(value))return "active";
 if(["cancelled","cancelled_by_user"].includes(value))return "cancelled";
 if(["paused","past_due"].includes(value))return "past_due";
 return "pending";
}

async function mercadoPagoGet(path:string){const token=process.env.MERCADOPAGO_ACCESS_TOKEN;if(!token||token==="[SENSITIVE]")throw new Error("Mercado Pago no está configurado.");const response=await fetch(`https://api.mercadopago.com${path}`,{headers:{authorization:`Bearer ${token}`},cache:"no-store"});const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(`Mercado Pago respondió ${response.status}.`);return body as Record<string,unknown>;}

export async function reconcileMembershipSubscription(providerId:string){const remote=await mercadoPagoGet(`/preapproval/${encodeURIComponent(providerId)}`),db=adminCms(),local=await db.from("membership_subscriptions").select("id,user_id,status").eq("provider","mercadopago").eq("provider_subscription_id",providerId).maybeSingle();if(local.error||!local.data)throw new Error("Suscripción ajena a EFOVI.");const status=membershipStatus(String(remote.status??"pending")),now=new Date().toISOString();if(status==="active")await db.from("membership_subscriptions").update({status:"cancelled",expires_at:now,updated_at:now}).eq("user_id",local.data.user_id).eq("status","active").neq("id",local.data.id);const update=await db.from("membership_subscriptions").update({status,provider_status:String(remote.status??""),next_payment_at:remote.next_payment_date??null,cancelled_at:status==="cancelled"?now:null,updated_at:now,metadata:{remote_status:remote.status??null}}).eq("id",local.data.id);if(update.error)throw update.error;return{subscriptionId:local.data.id,userId:local.data.user_id,status};}

export async function reconcileMembershipPayment(providerPaymentId:string){const remote=await mercadoPagoGet(`/authorized_payments/${encodeURIComponent(providerPaymentId)}`),subscriptionProviderId=String(remote.preapproval_id??remote.subscription_id??"");if(!subscriptionProviderId)throw new Error("Pago recurrente sin suscripción.");const subscription=await adminCms().from("membership_subscriptions").select("id,user_id,external_reference,plan_price_amount,currency").eq("provider_subscription_id",subscriptionProviderId).maybeSingle();if(subscription.error||!subscription.data)throw new Error("Pago recurrente ajeno a EFOVI.");const approved=String(remote.status??"").toLowerCase()==="approved",amount=Number(remote.transaction_amount??remote.amount??subscription.data.plan_price_amount),currency=String(remote.currency_id??subscription.data.currency??"ARS"),externalReference=`membership_payment_${providerPaymentId}`;const payment=await adminCms().from("payments").upsert({user_id:subscription.data.user_id,membership_id:subscription.data.id,provider:"mercadopago",provider_payment_id:providerPaymentId,external_reference:externalReference,amount,currency,status:approved?"approved":"pending",status_detail:String(remote.status_detail??remote.status??""),approved_at:approved?(remote.date_approved??new Date().toISOString()):null,metadata:{mercadopago_subscription_id:subscriptionProviderId}},{onConflict:"external_reference"});if(payment.error)throw payment.error;if(approved)await reconcileMembershipSubscription(subscriptionProviderId);return{approved};}
