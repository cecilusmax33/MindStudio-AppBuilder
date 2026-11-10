import { useApp } from "../store";
import { CATEGORY_META, type Category } from "../types";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "./Icons";
import Reveal from "./Reveal";

const CATEGORIES = Object.keys(CATEGORY_META) as Category[];

const ICONS: Record<Category, IconName> = {
  landing: "zap",
  store: "cart",
  dashboard: "layers",
  portfolio: "pen",
  blog: "template",
};

export default function TemplatesPanel() {
  const { createFromTemplate } = useApp();

  return (
    <div className="flex flex-col gap-5 p-4 md:p-5">
      <div>
        <h2 className="text-lg font-bold tracking-tight">Start from a template</h2>
        <p className="mt-1 text-sm text-white/55">Each template opens as an editable project with working sections.</p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {CATEGORIES.map((category, index) => {
          const meta = CATEGORY_META[category];
          return (
            <li key={category}>
              <Reveal delay={index * 70}>
                <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,.8)]">
                  <div className={cn("relative h-24 overflow-hidden bg-linear-to-br", meta.gradient)}>
                    <div className="absolute inset-0 grid place-items-center text-white/85 transition duration-500 group-hover:scale-110">
                      <Icon name={ICONS[category]} size={34} />
                    </div>
                    <div className="absolute inset-0 bg-[linear-gradient(transparent_55%,rgba(5,7,10,.9))]" />
                  </div>
                  <div className="flex items-start gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold">{meta.label}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/55">{meta.hint}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => createFromTemplate(category)}
                      aria-label={`Use the ${meta.label} template`}
                      className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-black transition duration-200 hover:bg-white/85 active:scale-95"
                    >
                      Use
                    </button>
                  </div>
                </article>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
