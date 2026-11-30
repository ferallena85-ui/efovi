import { notFound, redirect } from "next/navigation";
import { isAdminSession } from "../../lib/admin-auth";
import { isPageConfigKey, pageConfigDefinitions } from "../../lib/admin-page-config";
import { ModuleEditor } from "./module-editor";
import { ResourcesAdmin } from "../recursos/resources-admin";
import { HomeAdmin, NavigationAdmin } from "../site-settings-admin";
import { ParashaAdmin } from "../parasha/parasha-admin";
import { TeachersAdmin } from "../docentes/teachers-admin";
import { TeacherPageAdmin } from "../docentes/teacher-page-admin";
import { ConsultationsAdmin } from "../consultas/consultations-admin";
import { ProfessionalsAdmin } from "../terapeutas/professionals-admin";
import { SectionCategoriesAdmin } from "../section-categories-admin";
import { PodcastAdmin } from "../podcast/podcast-admin";
import { MembershipAdmin } from "../membership-admin";
import { ContentAccessAdmin } from "../content-access-admin";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ module: string }> }) {
  if (!await isAdminSession()) redirect("/admin");
  const { module } = await params;
  if(module==="menu")return <NavigationAdmin/>;
  if(module==="navegacion")redirect("/admin/menu");
  if(module==="parasha")return <div className="space-y-8"><ParashaAdmin/><ContentAccessAdmin type="parasha"/></div>;
  if(module==="podcast")return <PodcastAdmin/>;
  if(module==="docentes")return <div className="space-y-8"><TeachersAdmin/><TeacherPageAdmin/></div>;
  if(module==="consultas")return <ConsultationsAdmin/>;
  if(module==="terapeutas")return <ProfessionalsAdmin/>;
  if(module==="membresias")return <MembershipAdmin/>;
  if (!isPageConfigKey(module)) notFound();
  if(module==="inicio")return <div className="space-y-8"><HomeAdmin/><div className="mx-auto max-w-6xl px-5 pb-10"><SectionCategoriesAdmin sectionKey="inicio"/></div></div>;
  if(module==="recursos")return <div className="space-y-8"><ModuleEditor moduleKey={module} {...pageConfigDefinitions[module]} /><ResourcesAdmin/><ContentAccessAdmin type="resources"/></div>;
  return <div className="space-y-8"><ModuleEditor moduleKey={module} {...pageConfigDefinitions[module]} /><div className="mx-auto max-w-6xl px-5 pb-10"><SectionCategoriesAdmin sectionKey={module}/></div></div>;
}
