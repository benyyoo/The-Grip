import type { Post } from "../types";

export const POSTS: Omit<Post, "id">[] = [
  {
    kind: "vijest",
    title: "Dobrodošli na Staza Sarajevo",
    date: "",
    eventDate: "",
    location: "",
    body: "Ovdje admini objavljuju vijesti i najave evenata za MTB zajednicu oko Sarajeva: vožnje, trke, čišćenje staza i druženja.",
  },
];
