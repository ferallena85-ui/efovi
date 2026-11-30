"use client";

import { useMemo, useState } from "react";
import { ResourceCard } from "./resource-card";
import { type FreeResource } from "./resources-data";

type DirectoryCategory = { id: string; label: string };

export function ResourceDirectory({ resources, categories, initialCategory }: { resources: FreeResource[]; categories: DirectoryCategory[]; initialCategory?: string }) {
  const sourceResources = resources;
  const resourceCategories = [{ id: "all", label: "Todos los recursos" }, ...categories];
  const [selectedCategory, setSelectedCategory] = useState(initialCategory && resourceCategories.some((category)=>category.id===initialCategory) ? initialCategory : "all");
  const [showAllCategories, setShowAllCategories] = useState(false);

  const compactCategoryIds = [
    "all",
    "cuerpo-emocion",
    "vinculos-familia",
    "psicologia-sentido",
    "espiritualidad-conciencia",
  ];
  const primaryCategories = compactCategoryIds.map((id) => resourceCategories.find((category) => category.id === id)).filter(Boolean) as DirectoryCategory[];
  const additionalCategories = resourceCategories.filter(
    (category) => !compactCategoryIds.includes(category.id),
  );

  const categoryButton = (category: DirectoryCategory) => {
    const isSelected = selectedCategory === category.id;

    return (
      <button
        key={category.id}
        type="button"
        onClick={() => setSelectedCategory(category.id)}
        aria-pressed={isSelected}
        className={`min-h-9 rounded-full px-1.5 py-1.5 text-[0.56rem] font-black leading-tight transition sm:px-2 sm:text-[0.65rem] ${
          isSelected
            ? "bg-[#5f168f] text-white shadow-md shadow-violet-950/15"
            : "border border-violet-100 bg-white text-violet-900 hover:bg-violet-50"
        }`}
      >
        {category.id === "all"
          ? "Todos"
          : category.id === "cuerpo-emocion"
            ? "Cuerpo y emociones"
            : category.label}
      </button>
    );
  };

  const visibleResources = useMemo(
    () =>
      selectedCategory === "all"
        ? sourceResources
        : sourceResources.filter(
            (resource) => resource.category === selectedCategory,
          ),
    [selectedCategory, sourceResources],
  );
  const latestResourceIds = useMemo(() => new Set(sourceResources.slice(0, 6).map((resource) => resource.id)), [sourceResources]);

  const categoryLabel =
    resourceCategories.find((category) => category.id === selectedCategory)
      ?.label ?? "Todos los recursos";

  return (
    <div className="lg:grid lg:grid-cols-[minmax(220px,0.24fr)_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-12">
      <aside className="hidden lg:sticky lg:top-28 lg:block" aria-label="Temas de recursos">
        <div className="rounded-xl border border-violet-100 bg-white p-3 shadow-sm shadow-violet-950/5">
          <p className="px-4 pb-3 pt-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-700">
            Explorar por tema
          </p>
          <div className="space-y-1">
            {resourceCategories.map((category) => {
              const isSelected = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-lg px-4 py-3 text-left text-sm font-semibold leading-5 transition ${
                    isSelected
                      ? "bg-[#5f168f] text-white shadow-md shadow-violet-950/15"
                      : "text-violet-950 hover:bg-violet-50"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <div
          className={`mb-8 gap-1.5 lg:hidden ${
            showAllCategories
              ? "flex flex-wrap justify-center"
              : "grid grid-cols-3 items-stretch"
          }`}
          aria-label="Filtrar recursos por tema"
        >
          {primaryCategories.map(categoryButton)}
          {showAllCategories ? additionalCategories.map(categoryButton) : null}
          <button
            type="button"
            onClick={() => {
              const nextValue = !showAllCategories;
              setShowAllCategories(nextValue);
              if (
                !nextValue &&
                additionalCategories.some(
                  (category) => category.id === selectedCategory,
                )
              ) {
                setSelectedCategory("all");
              }
            }}
            aria-expanded={showAllCategories}
            className={`min-h-9 rounded-full border border-violet-200 bg-white px-1.5 py-1.5 text-[0.56rem] font-black leading-tight text-violet-800 transition hover:bg-violet-50 sm:px-2 sm:text-[0.65rem] ${showAllCategories ? "whitespace-nowrap" : "w-full"}`}
          >
            {showAllCategories ? "Ver menos" : "Ver más"}
          </button>
        </div>

        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-sm font-bold text-violet-950" aria-live="polite">
            {categoryLabel}
          </p>
          <p className="text-sm text-slate-500">
            {visibleResources.length} {visibleResources.length === 1 ? "recurso" : "recursos"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:gap-8">
          {visibleResources.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} isNew={latestResourceIds.has(resource.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
