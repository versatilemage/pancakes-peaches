import Link from "next/link";
import { DiaryFiltersForm } from "@/components/filters/diary-filters";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { formatLongDate, parseDateInput } from "@/lib/dates";
import { requireDiaryMember } from "@/lib/dal";
import { markPlanCompleted } from "@/modules/memories/actions";
import { parseDiaryFilters } from "@/modules/memories/filters";
import { listMemories } from "@/modules/memories/queries";

export default async function PlansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { diary } = await requireDiaryMember();
  const filters = parseDiaryFilters(
    { ...(await searchParams), status: "PLANNED" },
    diary.timezone,
  );
  const plans = await listMemories({ ...filters, status: "PLANNED", order: "oldest" });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl">Our Plans</h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-soft-grey">
            Dates you hope to keep, written down before they happen. A plan
            stays a plan until you mark it complete.
          </p>
        </div>
        <Link
          href="/memories/new?status=planned"
          className="inline-flex min-h-11 items-center rounded-sm bg-deep-wine px-4 text-sm text-paper"
        >
          Plan a date
        </Link>
      </header>
      <DiaryFiltersForm action="/plans" filters={{ ...filters, status: "PLANNED" }} />
      {plans.length === 0 ? (
        <EmptyState
          title="No plans here yet"
          body="When you plan a date, it will wait here until the day arrives. A plan stays a plan until you mark it complete."
        />
      ) : (
        <ul className="flex flex-col gap-6">
          {plans.map((plan) => {
            const date = parseDateInput(plan.eventDate);
            const completeAction = markPlanCompleted.bind(null, plan.id);

            return (
              <li key={plan.id} className="border-b border-fine-border pb-6">
                <p className="text-sm text-soft-grey">
                  {date ? formatLongDate(date) : plan.eventDate}
                </p>
                <h2 className="mt-2 font-serif text-3xl">
                  <Link href={`/memories/${plan.id}`}>{plan.title}</Link>
                </h2>
                {plan.locations.length > 0 ? (
                  <p className="mt-2 text-sm text-soft-grey">
                    {plan.locations.map((location) => location.placeName).join(" · ")}
                  </p>
                ) : null}
                <form action={completeAction} className="mt-4">
                  <Button type="submit" variant="secondary">
                    Mark this plan completed
                  </Button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
