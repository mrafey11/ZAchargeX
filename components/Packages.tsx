import { ArrowUpRight, BatteryCharging, Cable, Check, Info, Minus, ShieldCheck, Wrench, Zap, type LucideIcon } from "lucide-react";
import type { PackageKey } from "@/lib/booking";
import { getOptions } from "@/lib/options";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

/** What a package can include. The backend says which package includes which. */
const ROWS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "labour", label: "Installation & commissioning", icon: Wrench },
  { key: "board", label: "Distribution board & protection", icon: ShieldCheck },
  { key: "cables", label: "Cables, ducting & fixing material", icon: Cable },
  { key: "earthing", label: "Earthing (grounding)", icon: Zap },
];
const TONES: Record<PackageKey, string> = { labour: "bg-white", material: "bg-pale", full: "bg-lime" };

/** The three packages as cards, then side by side. Never any prices here: they are quoted in writing. */
export default async function Packages({ heading = true }: { heading?: boolean }) {
  const { packages } = await getOptions();
  if (!packages.length) return null;
  return (
    <section id="packages" className="scroll-mt-28 bg-mint py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {heading && (
          <SectionHeading
            title={
              <>
                Our Installation <span className="text-leaf">Packages</span>
              </>
            }
            text="Pick the one that fits your home. We confirm it with you and send a written quotation."
          />
        )}

        <div className={`grid gap-4 lg:grid-cols-3 ${heading ? "mt-16" : ""}`}>
          {packages.map((p, i) => (
            <Reveal key={p.key} delay={i * 0.1} className="h-full">
              <article className={`flex h-full flex-col rounded-[2rem] p-7 md:p-9 ${TONES[p.key]}`}>
                <p className="font-semibold text-ink/70">Package {i + 1}</p>
                <h3 className="display mt-2 text-3xl md:text-4xl lg:min-h-[3.3em] lg:text-[2.1rem] xl:min-h-[2.2em] xl:text-4xl">{p.name}</h3>
                <p className="mt-4 text-ink/75">{p.bestFor}.</p>
                <ul className="mt-8 flex-1 space-y-3 border-t border-ink/10 pt-7">
                  {ROWS.filter((r) => p.includes.includes(r.key)).map(({ key, label, icon: Icon }) => (
                    <li key={key} className="flex items-center gap-3 font-medium">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-lime">
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      {label}
                    </li>
                  ))}
                </ul>
                <div className="mt-9">
                  <Button href={`/book?package=${p.key}`} variant="dark" icon={<ArrowUpRight className="h-4 w-4" />}>
                    Get a Quotation
                  </Button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-4 rounded-[2rem] bg-white p-4 sm:p-7 md:p-9">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">What each installation package includes</caption>
            <colgroup>
              <col className="w-[37%] md:w-[31%]" />
              {packages.map((p) => (
                <col key={p.key} />
              ))}
            </colgroup>
            <thead>
              <tr className="align-bottom">
                <th scope="col" className="pb-5 pr-2 text-sm font-semibold text-muted sm:text-base">
                  What&apos;s included
                </th>
                {packages.map((p, i) => (
                  <th key={p.key} scope="col" className="px-1 pb-5 text-center font-semibold sm:px-3">
                    <span className="block text-sm sm:text-base">Package {i + 1}</span>
                    <span className="mt-1 hidden text-sm font-normal text-muted md:block">{p.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.key} className="border-t border-ink/10">
                  <th scope="row" className="py-4 pr-2 text-sm font-medium leading-snug sm:text-base">
                    {r.label}
                  </th>
                  {packages.map((p) => {
                    const yes = p.includes.includes(r.key);
                    return (
                      <td key={p.key} className="px-1 py-4 text-center">
                        <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${yes ? "bg-lime text-ink" : "text-ink/35"}`}>
                          {yes ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden /> : <Minus className="h-4 w-4" aria-hidden />}
                          <span className="sr-only">{yes ? "Included" : "Not included"}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="hidden border-t border-ink/10 align-top sm:table-row">
                <th scope="row" className="py-4 pr-2 text-sm font-medium sm:text-base">
                  Best for
                </th>
                {packages.map((p) => (
                  <td key={p.key} className="px-1 py-4 text-center text-xs leading-snug text-muted sm:px-3 sm:text-sm">
                    {p.bestFor}
                  </td>
                ))}
              </tr>
              {/* Three columns are too narrow for sentences on a phone. */}
              <tr className="border-t border-ink/10 sm:hidden">
                <td colSpan={packages.length + 1} className="pt-4 text-sm leading-snug">
                  <p className="font-medium">Best for</p>
                  {packages.map((p, i) => (
                    <p key={p.key} className="mt-2 text-muted">
                      <span className="font-semibold text-ink">Package {i + 1}:</span> {p.bestFor}
                    </p>
                  ))}
                </td>
              </tr>
            </tbody>
          </table>
        </Reveal>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Note icon={Info} title="What is earthing?">
            Earthing gives stray electricity a safe path into the ground, so a fault trips the protection instead of giving someone a shock.
          </Note>
          <Note icon={BatteryCharging} title="Do you already have a charger?">
            Our packages cover the installation. The charger unit is not included, so you supply your own.
          </Note>
        </div>
      </div>
    </section>
  );
}

function Note({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full items-start gap-5 rounded-[2rem] bg-white p-7">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pale text-leaf">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-muted">{children}</p>
      </div>
    </div>
  );
}
