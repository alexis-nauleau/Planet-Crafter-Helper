import { useEffect, useState } from "react";

export interface News {
  title: string;
  url: string;
  date: string;
}

/** Dernières annonces Steam, lues en direct ; affiche `fallback` en attendant ou si l'appel échoue */
export function useLatestNews(fallback: News[]): News[] {
  const [news, setNews] = useState(fallback);

  useEffect(() => {
    let active = true;
    fetch("/api/news")
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : null))
      .then((data: News[] | null) => {
        if (active && Array.isArray(data) && data.length > 0) setNews(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return news;
}