import type { Metadata } from "next";
import { ResourceDirectory } from "./resource-directory";
import { getPublicResourceCatalog } from "../lib/resource-cms";
import type { FreeResource } from "./resources-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const { settings } = await getPublicResourceCatalog();
    return { title: `${settings.title} | EFOVI`, description: settings.description };
  } catch {
    return { title: "Recursos gratis | EFOVI" };
  }
}

export default async function FreeResourcesPage({searchParams}:{searchParams:Promise<{categoria?:string|string[]}>}) {
  const rawCategory=(await searchParams).categoria;
  const initialCategory=Array.isArray(rawCategory)?rawCategory[0]:rawCategory;
  const { resources, categories, settings } = await getPublicResourceCatalog();
  const cards: FreeResource[] = resources.map((resource) => ({
    id: resource.id, title: resource.title, description: resource.description,
    category: resource.category, categoryLabel: resource.category_label,
    image: resource.image_url || "/recursos-gratis/pensamientos-emociones.png",
    imageAlt: resource.image_alt || resource.title, slug: resource.slug,
    publishedAt: resource.updated_at || resource.created_at || new Date(0).toISOString(),
    buttonLabel: resource.button_label,
    membersOnly: resource.access_level === "members",
  }));

  return (
    <main className="min-h-screen bg-[#fbf9ff] text-violet-950">
      <section className="border-b border-violet-100 bg-[linear-gradient(145deg,#ffffff,#f1e7ff_65%,#fbf9ff)] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-violet-700">{settings.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">{settings.title}</h1>
          {settings.subtitle ? <p className="mt-3 text-xl font-bold text-violet-800">{settings.subtitle}</p> : null}
          <p className="mx-auto mt-5 max-w-3xl text-lg leading-8 text-slate-600 sm:text-xl">{settings.description}</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-label="Directorio de recursos gratuitos">
        <ResourceDirectory resources={cards} categories={categories.map((category) => ({ id: category.slug, label: category.name }))} initialCategory={initialCategory} />
      </section>
    </main>
  );
}

