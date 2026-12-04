export const CITY = { TUP: "Tirupur", CBE: "Coimbatore", CHN: "Chennai", BLR: "Bangalore" };
export const CITY_TABS = [{ key: "ALL", label: "All" }, ...Object.entries(CITY).map(([key, label]) => ({ key, label }))];
export const CITY_OPTIONS = Object.entries(CITY).map(([value, label]) => ({ value, label, hint: value }));
export const CITY_COLORS = {
  TUP: "bg-orange-50 text-orange-600 ring-orange-100",
  CBE: "bg-sky-50 text-sky-600 ring-sky-100",
  CHN: "bg-violet-50 text-violet-600 ring-violet-100",
  BLR: "bg-emerald-50 text-emerald-600 ring-emerald-100",
};
