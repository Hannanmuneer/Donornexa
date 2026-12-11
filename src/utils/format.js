export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}
export function titleCase(value="") {
  return String(value).replace(/([A-Z])/g," $1").replace(/[-_]/g," ").replace(/^./,s=>s.toUpperCase());
}
export function getErrorMessage(error, fallback="Something went wrong") {
  return error?.response?.data?.message || error?.message || fallback;
}
export function toQuery(params={}) {
  return Object.fromEntries(Object.entries(params).filter(([,v])=>v!=="" && v!==null && v!==undefined));
}
