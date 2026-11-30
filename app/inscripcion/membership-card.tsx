import Link from "next/link";
import type { MembershipPlan } from "./membership-plans";

const planThemes = {
  gratis: {
    card: "border-violet-100 bg-[#fcfaff] text-violet-950",
    secondary: "text-slate-500",
    check: "bg-violet-100 text-violet-800",
    button: "bg-violet-100 text-violet-950 hover:bg-violet-800 hover:text-white",
  },
  cursos: {
    card: "border-violet-200 bg-[#eee2fa] text-violet-950",
    secondary: "text-violet-700",
    check: "bg-white/75 text-violet-800",
    button: "bg-[#7b2bab] text-white hover:bg-[#5f168f]",
  },
  completa: {
    card: "border-violet-700 bg-[linear-gradient(155deg,#68209a,#3b0d6d)] text-white shadow-violet-950/20",
    secondary: "text-violet-100",
    check: "bg-white/15 text-white",
    button: "bg-white text-violet-950 hover:bg-violet-100",
  },
  efovi: {
    card: "border-violet-700 bg-[linear-gradient(155deg,#68209a,#3b0d6d)] text-white shadow-violet-950/20",
    secondary: "text-violet-100",
    check: "bg-white/15 text-white",
    button: "bg-white text-violet-950 hover:bg-violet-100",
  },
} as const;

export function MembershipCard({ plan }: { plan: MembershipPlan }) {
  const theme = planThemes[plan.id];
  const descriptionId = `${plan.id}-billing`;

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl border p-6 shadow-xl shadow-violet-950/8 sm:p-8 ${theme.card}`}
    >
      {plan.badge ? (
        <span className="absolute right-5 top-5 rounded-full bg-white/15 px-3 py-1.5 text-[0.68rem] font-black uppercase tracking-[0.16em] text-white ring-1 ring-white/25">
          {plan.badge}
        </span>
      ) : null}

      <h2 className={`text-xl font-black tracking-tight sm:text-2xl ${plan.badge ? "pr-28" : ""}`}>
        {plan.name}
      </h2>

      <div className="mt-8">
        <p className="whitespace-nowrap text-5xl font-black leading-none tracking-tight sm:text-6xl">
          {plan.price}
        </p>
        <p id={descriptionId} className={`mt-3 text-sm font-semibold ${theme.secondary}`}>
          {plan.billingLabel}
        </p>
      </div>

      <div className="my-7 h-px bg-current opacity-10" />

      <p className="text-xs font-black uppercase tracking-[0.18em] opacity-80">
        Incluye
      </p>
      <ul className="mt-5 flex-1 space-y-4">
        {plan.benefits.map((benefit) => (
          <li key={benefit.label} className="flex items-start gap-3 text-sm leading-6">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-black ${theme.check}`}
              aria-hidden="true"
            >
              ✓
            </span>
            <span>
              <span>{benefit.label}</span>
              {benefit.note ? (
                <span className={`mt-1.5 block text-xs leading-5 font-normal ${theme.secondary}`}>
                  {benefit.note}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>

      {plan.id === "gratis" ? (
        <Link
          href="/inscripcion"
          data-membership-plan={plan.id}
          aria-describedby={descriptionId}
          className={`mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 py-3 text-center text-sm font-black transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 ${theme.button}`}
        >
          Crear cuenta gratis
        </Link>
      ) : (
        <span
          aria-describedby={descriptionId}
          className={`mt-8 inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-full px-5 py-3 text-center text-sm font-black opacity-70 ${theme.button}`}
        >
          Próximamente
        </span>
      )}
    </article>
  );
}
