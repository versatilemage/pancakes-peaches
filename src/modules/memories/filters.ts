import { parseDateInput, todayInTimeZone } from "@/lib/dates";
import type { DiaryFilters, MemoryStatus } from "@/modules/memories/types";

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function parseDiaryFilters(
  searchParams: Record<string, string | string[] | undefined>,
  timeZone: string,
): DiaryFilters {
  const statusValue = firstValue(searchParams.status).toUpperCase();
  const rangeValue = firstValue(searchParams.range);
  const orderValue = firstValue(searchParams.order);
  const today = todayInTimeZone(timeZone);
  const year = today.slice(0, 4);
  const previousYear = String(Number(year) - 1);

  let range: DiaryFilters["range"] = "all";
  let from = firstValue(searchParams.from);
  let to = firstValue(searchParams.to);

  if (rangeValue === "this-year") {
    range = "this-year";
    from = `${year}-01-01`;
    to = `${year}-12-31`;
  } else if (rangeValue === "previous-year") {
    range = "previous-year";
    from = `${previousYear}-01-01`;
    to = `${previousYear}-12-31`;
  } else if (rangeValue === "custom" || from || to) {
    range = "custom";
  }

  if (from && !parseDateInput(from)) {
    from = "";
  }

  if (to && !parseDateInput(to)) {
    to = "";
  }

  return {
    q: firstValue(searchParams.q).trim(),
    status:
      statusValue === "PLANNED" || statusValue === "COMPLETED"
        ? (statusValue as MemoryStatus)
        : "ALL",
    range,
    from,
    to,
    order: orderValue === "oldest" ? "oldest" : "newest",
  };
}

export function filtersAreActive(filters: DiaryFilters) {
  return Boolean(
    filters.q ||
      filters.status !== "ALL" ||
      filters.range !== "all" ||
      filters.from ||
      filters.to,
  );
}

export function filtersToQuery(filters: Partial<DiaryFilters>) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.range && filters.range !== "all") params.set("range", filters.range);
  if (filters.range === "custom" && filters.from) params.set("from", filters.from);
  if (filters.range === "custom" && filters.to) params.set("to", filters.to);
  if (filters.order && filters.order !== "newest") params.set("order", filters.order);

  const query = params.toString();
  return query ? `?${query}` : "";
}
