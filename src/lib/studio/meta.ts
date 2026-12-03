export function studioHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Independent AI Studio` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Independent AI Studio` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
