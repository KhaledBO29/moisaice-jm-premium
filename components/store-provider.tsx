"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { BagItem, Lang, Product, Settings } from "@/lib/schema";
import { dictionary } from "@/lib/i18n";
import { normalizeBag } from "@/lib/commerce";
type State = {
  lang: Lang;
  theme: "light" | "dark";
  currency: "COP" | "USD";
  wishlist: string[];
  bag: BagItem[];
};
const initial: State = {
  lang: "es",
  theme: "light",
  currency: "COP",
  wishlist: [],
  bag: [],
};
type Store = State & {
  products: Product[];
  settings: Settings;
  demo: boolean;
  set: (state: Partial<State>) => void;
  add: (items: BagItem[]) => void;
  favorite: (sku: string) => void;
  t: typeof dictionary.es | typeof dictionary.en;
  notice: string;
  notify: (text: string) => void;
};
const Context = createContext<Store | null>(null);
export function StoreProvider({
  products,
  settings,
  demo,
  children,
}: {
  products: Product[];
  settings: Settings;
  demo: boolean;
  children: ReactNode;
}) {
  const [state, update] = useState<State>({
    ...initial,
    theme: settings.defaultTheme,
  });
  const [ready, setReady] = useState(false);
  const [notice, notify] = useState("");
  useEffect(() => {
    try {
      const s = JSON.parse(
        localStorage.getItem("moisaice-visitor-v1") ?? "null",
      );
      if (s)
        update({
          lang: s.lang === "en" ? "en" : "es",
          theme: s.theme === "dark" ? "dark" : "light",
          currency: s.currency === "USD" ? "USD" : "COP",
          wishlist: Array.isArray(s.wishlist)
            ? s.wishlist.filter((v: unknown) => typeof v === "string")
            : [],
          bag: normalizeBag(
            Array.isArray(s.bag)
              ? s.bag.filter(
                  (v: unknown) => v && typeof v === "object" && "sku" in v,
                )
              : [],
            products,
          ),
        });
    } catch {}
    setReady(true);
  }, [products]);
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.lang = state.lang === "es" ? "es-CO" : "en-US";
    if (ready)
      try {
        localStorage.setItem("moisaice-visitor-v1", JSON.stringify(state));
      } catch {}
  }, [state, ready]);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => notify(""), 3000);
      return () => clearTimeout(id);
    }
  }, [notice]);
  const set = (patch: Partial<State>) => update((s) => ({ ...s, ...patch }));
  return (
    <Context.Provider
      value={{
        ...state,
        products,
        settings,
        demo,
        set,
        t: dictionary[state.lang],
        notice,
        notify,
        add: (items) => {
          update((s) => ({
            ...s,
            bag: normalizeBag([...s.bag, ...items], products),
          }));
          notify(dictionary[state.lang].added);
        },
        favorite: (sku) =>
          update((s) => ({
            ...s,
            wishlist: s.wishlist.includes(sku)
              ? s.wishlist.filter((i) => i !== sku)
              : [...s.wishlist, sku],
          })),
      }}
    >
      {children}
      <div role="status" className={notice ? "toast" : "sr-only"}>
        {notice}
      </div>
    </Context.Provider>
  );
}
export function useStore() {
  const s = useContext(Context);
  if (!s) throw Error("Missing provider");
  return s;
}
