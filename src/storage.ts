import { useSyncExternalStore } from "react";
import { type Data, type Day, entry, fresh, schema } from "./model";
const key = "luma-planner:v1:" + location.pathname.replace(/index\.html$/, "");
let raw: string | null = null,
  failure = false;
function load() {
  try {
    raw = localStorage.getItem(key);
    return raw ? schema.parse(JSON.parse(raw)) : fresh();
  } catch {
    failure = true;
    return fresh();
  }
}
let data = load();
const subs = new Set<() => void>();
const notify = () => subs.forEach((fn) => fn());
function subscribe(fn: () => void) {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
export function useData() {
  return useSyncExternalStore(subscribe, () => data);
}
export const storageError = () => failure;
export function replace(next: Data) {
  if (!schema.safeParse(next).success) {
    alert("Bu kayıt geçersiz. Alanları kontrol et.");
    return false;
  }
  const json = JSON.stringify(next);
  try {
    if (failure) throw Error();
    if (localStorage.getItem(key) !== raw) {
      data = load();
      notify();
      alert(
        "Kayıt başka bir sekmede değişti. Son veriler yüklendi, işlemi tekrarla.",
      );
      return false;
    }
    if (new Blob([json]).size > 4500000) throw Error();
    localStorage.setItem(key, json);
  } catch {
    alert(
      "Kayıt yapılamadı. Tarayıcı depolamasını kontrol et veya görsel sayısını azalt. Önceki kayıt korundu.",
    );
    return false;
  }
  raw = json;
  data = next;
  notify();
  return true;
}
export function edit(fn: (d: Data) => void) {
  const d = structuredClone(data);
  fn(d);
  return replace(d);
}
export function changeDay(date: string, fn: (day: Day) => void) {
  return edit((d) => {
    const r = entry(d, date);
    fn(r);
    d.days[date] = r;
  });
}
window.addEventListener("storage", (e) => {
  if (e.key === key || e.key === null) {
    data = load();
    notify();
  }
});
export function download(
  name: string,
  text: string,
  type = "application/json",
) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
export function backup() {
  download(
    "Luma-" + new Date().toISOString().slice(0, 10) + ".json",
    failure && raw ? raw : JSON.stringify(data),
  );
}
export async function restore(file: File) {
  try {
    if (file.size > 5000000) throw Error();
    const next = schema.parse(JSON.parse(await file.text()));
    if (confirm("Mevcut kayıtların yerini yedek alacak. Devam edilsin mi?"))
      return replace(next);
  } catch {
    alert("Bu dosya geçerli bir Luma yedeği değil. Kayıtlar değiştirilmedi.");
  }
}

export function toggleHabit(id: string, date: string) {
  return changeDay(date, (d) => {
    d.checks = d.checks.includes(id)
      ? d.checks.filter((i) => i !== id)
      : [...d.checks, id];
  });
}
