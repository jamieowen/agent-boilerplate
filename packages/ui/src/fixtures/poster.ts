import type { PosterProps } from "@repo/schemas";

/** Example props, shared by stories and (later) render previews and test sessions. */
export const posterFixtures = {
  bold: { title: "Launch Night", subtitle: "An evening of demos", date: "Friday 9 January, 7pm", location: "The Old Library", style: "bold" },
  minimal: { title: "Quiet Hours", subtitle: "Reading room open late", date: "Every Thursday, 6–10pm", location: "Floor 3", style: "minimal" },
  playful: { title: "Summer Fête", subtitle: "Cake, games and a brass band", date: "Saturday 20 June, noon", location: "Village Green", style: "playful" },
} satisfies Record<PosterProps["style"], PosterProps>;
