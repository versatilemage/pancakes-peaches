import { Button } from "@/components/ui/button";
import { filtersAreActive } from "@/modules/memories/filters";
import type { DiaryFilters } from "@/modules/memories/types";

type DiaryFiltersProps = {
  action: string;
  filters: DiaryFilters;
  showOrder?: boolean;
};

function FilterFields({
  action,
  filters,
  showOrder,
  active,
}: DiaryFiltersProps & { active: boolean }) {
  return (
    <form
      action={action}
      method="get"
      className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="flex flex-col gap-2 text-sm">
        <span>Search</span>
        <input
          type="search"
          name="q"
          defaultValue={filters.q}
          placeholder="Title, place, or a line from the story"
          className="min-h-11 rounded-sm border border-fine-border bg-paper px-3"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>Status</span>
        <select
          name="status"
          defaultValue={filters.status}
          className="min-h-11 rounded-sm border border-fine-border bg-paper px-3"
        >
          <option value="ALL">All</option>
          <option value="COMPLETED">Completed</option>
          <option value="PLANNED">Planned</option>
        </select>
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>When</span>
        <select
          name="range"
          defaultValue={filters.range}
          className="min-h-11 rounded-sm border border-fine-border bg-paper px-3"
        >
          <option value="all">All time</option>
          <option value="this-year">This year</option>
          <option value="previous-year">Previous year</option>
          <option value="custom">Custom dates</option>
        </select>
      </label>
      {showOrder ? (
        <label className="flex flex-col gap-2 text-sm">
          <span>Order</span>
          <select
            name="order"
            defaultValue={filters.order}
            className="min-h-11 rounded-sm border border-fine-border bg-paper px-3"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">From the beginning</option>
          </select>
        </label>
      ) : null}
      <label className="flex flex-col gap-2 text-sm">
        <span>From</span>
        <input
          type="date"
          name="from"
          defaultValue={filters.from}
          className="min-h-11 rounded-sm border border-fine-border bg-paper px-3"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>To</span>
        <input
          type="date"
          name="to"
          defaultValue={filters.to}
          className="min-h-11 rounded-sm border border-fine-border bg-paper px-3"
        />
      </label>
      <div className="flex items-end gap-3 sm:col-span-2">
        <Button type="submit">Apply filters</Button>
        {active ? (
          <a
            href={action}
            className="inline-flex min-h-11 items-center text-sm text-deep-wine underline-offset-4 hover:underline"
          >
            Clear filters
          </a>
        ) : null}
      </div>
    </form>
  );
}

export function DiaryFiltersForm({
  action,
  filters,
  showOrder = false,
}: DiaryFiltersProps) {
  const active = filtersAreActive(filters);

  return (
    <>
      <div className="hidden border border-fine-border bg-warm-sand/30 md:block">
        <FilterFields
          action={action}
          filters={filters}
          showOrder={showOrder}
          active={active}
        />
      </div>
      <details
        className="border border-fine-border bg-warm-sand/30 md:hidden"
        open={active}
      >
        <summary className="cursor-pointer px-4 py-3 text-sm">
          {active ? "Filters on" : "Search and filter"}
        </summary>
        <FilterFields
          action={action}
          filters={filters}
          showOrder={showOrder}
          active={active}
        />
      </details>
    </>
  );
}
