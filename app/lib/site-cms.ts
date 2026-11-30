import "server-only";
import { publicCms } from "./supabase-cms";
import { siteNavigation, type NavigationItem } from "./site-navigation";

export type CmsNavigationItem = NavigationItem & {
  id: string; item_key: string; visible: boolean; nav_order: number; link_type: "internal" | "external"; dropdown_enabled: boolean;
};
export type HomeSelectionMode = "auto" | "manual";
export type HomeSection = {
  id: string; section_key: string; label: string; visible: boolean; sort_order: number;
  title: string; subtitle: string; description: string; selection_mode: HomeSelectionMode;
  max_items: number; selected_ids: string[]; settings: Record<string, unknown>;
};

const defaultSections: Omit<HomeSection, "id">[] = [
  { section_key:"hero",label:"Hero",visible:true,sort_order:1,title:"Escuela de Formación para la Vida",subtitle:"Escuela de Formación para la Vida",description:"Un espacio para conocerte, crecer y construir una vida con mayor conciencia, sentido y propósito.",selection_mode:"auto",max_items:3,selected_ids:[],settings:{} },
  { section_key:"mission",label:"Introducción institucional",visible:true,sort_order:2,title:"Una escuela para comprenderte, crecer y transformar tu manera de vivir",subtitle:"",description:"EFOVI nace como un espacio de formación integral donde el desarrollo personal, los vínculos, el conocimiento y la espiritualidad se encuentran.",selection_mode:"auto",max_items:1,selected_ids:[],settings:{} },
  { section_key:"upcoming-events",label:"Próximos eventos",visible:true,sort_order:3,title:"Próximos eventos",subtitle:"",description:"Descubrí las próximas experiencias de EFOVI y elegí cómo querés participar.",selection_mode:"auto",max_items:3,selected_ids:[],settings:{} },
  { section_key:"recordings",label:"Grabaciones",visible:true,sort_order:4,title:"Mirá encuentros anteriores",subtitle:"",description:"Reviví eventos y encuentros de EFOVI cuando quieras.",selection_mode:"auto",max_items:4,selected_ids:[],settings:{} },
  { section_key:"career",label:"Carrera",visible:true,sort_order:5,title:"Formación Integral para la Vida",subtitle:"Un camino de formación más profundo",description:"La propuesta formativa más profunda de EFOVI.",selection_mode:"auto",max_items:1,selected_ids:[],settings:{} },
  { section_key:"starting-points",label:"Empezá por donde estés",visible:true,sort_order:6,title:"Empezá por donde estés",subtitle:"",description:"Elegí la forma de acercarte a EFOVI que mejor acompañe tu momento.",selection_mode:"auto",max_items:3,selected_ids:[],settings:{} },
  { section_key:"courses",label:"Cursos",visible:true,sort_order:7,title:"Cursos para comenzar",subtitle:"",description:"Elegí una temática y empezá tu recorrido.",selection_mode:"auto",max_items:3,selected_ids:[],settings:{} },
  { section_key:"resources",label:"Recursos gratis",visible:true,sort_order:8,title:"Conocé EFOVI de forma gratuita",subtitle:"",description:"Pequeños espacios de lectura y reflexión para comenzar hoy mismo.",selection_mode:"auto",max_items:2,selected_ids:[],settings:{} },
  { section_key:"live-events",label:"Encuentros en vivo",visible:true,sort_order:9,title:"Encontrémonos en vivo",subtitle:"",description:"",selection_mode:"auto",max_items:3,selected_ids:[],settings:{} },
  { section_key:"memberships",label:"Membresías",visible:true,sort_order:10,title:"Una plataforma, diferentes formas de aprender",subtitle:"",description:"Accedé gratis, comprá solamente los cursos que te interesan o formá parte de EFOVI con una membresía.",selection_mode:"auto",max_items:3,selected_ids:[],settings:{} },
  { section_key:"final-cta",label:"CTA final",visible:true,sort_order:11,title:"Comenzá hoy tu camino de formación",subtitle:"Escuela de Formación para la Vida",description:"Elegí por dónde empezar y construí tu propio recorrido dentro de EFOVI.",selection_mode:"auto",max_items:1,selected_ids:[],settings:{} },
  { section_key:"footer",label:"Pie de página",visible:true,sort_order:12,title:"",subtitle:"",description:"Formando personas para una vida con propósito.",selection_mode:"auto",max_items:1,selected_ids:[],settings:{} },
];

export function fallbackNavigation(): CmsNavigationItem[] {
  return siteNavigation.map((item,index)=>({ ...item,children:[],id:item.href,item_key:item.href==="/"?"inicio":item.href.replace(/^\//,"").replaceAll("-","_"),visible:true,nav_order:index+1,link_type:"internal",dropdown_enabled:false }));
}
export function fallbackHomeSections(): HomeSection[] {
  return defaultSections.map((section)=>({ ...section,id:section.section_key }));
}
function normalizeNavigation(value: unknown): CmsNavigationItem {
  const row=value as Record<string,unknown>;
  return { id:String(row.id??""),item_key:String(row.item_key??row.id??""),label:String(row.label??""),href:String(row.href??"/"),children:Array.isArray(row.children)?row.children.filter((item):item is {label:string;href:string}=>Boolean(item&&typeof item==="object"&&typeof (item as Record<string,unknown>).label==="string"&&typeof (item as Record<string,unknown>).href==="string")):[],visible:row.visible!==false,nav_order:Number(row.nav_order)||0,link_type:row.link_type==="external"?"external":"internal",dropdown_enabled:row.dropdown_enabled!==false };
}
function normalizeSection(value: unknown): HomeSection {
  const row=value as Record<string,unknown>;
  return { id:String(row.id??""),section_key:String(row.section_key??""),label:String(row.label??""),visible:row.visible!==false,sort_order:Number(row.sort_order)||0,title:String(row.title??""),subtitle:String(row.subtitle??""),description:String(row.description??""),selection_mode:row.selection_mode==="manual"?"manual":"auto",max_items:Math.max(1,Number(row.max_items)||1),selected_ids:Array.isArray(row.selected_ids)?row.selected_ids.filter((id):id is string=>typeof id==="string"):[],settings:row.settings&&typeof row.settings==="object"&&!Array.isArray(row.settings)?row.settings as Record<string,unknown>:{} };
}
export async function getSiteNavigation() {
  try {
    const db=publicCms();
    const navigation=await db.from("cms_site_navigation").select("*").eq("visible",true).order("nav_order");
    if(navigation.error)throw navigation.error;
    return (navigation.data??[]).map(normalizeNavigation).map((item)=>({...item,children:[],dropdown_enabled:false}));
  } catch { return fallbackNavigation(); }
}
export async function getHomeSections() {
  try { const {data,error}=await publicCms().from("cms_home_sections").select("*").order("sort_order"); if(error)throw error; return (data??[]).map(normalizeSection); } catch { return fallbackHomeSections(); }
}
export { normalizeNavigation, normalizeSection };

