import path from "node:path";
import fs from "node:fs";
import Image from "@11ty/eleventy-img";

export default function (eleventyConfig) {
  // Fichiers copiés tels quels (adresses publiques conservées)
  eleventyConfig.addPassthroughCopy({ "src/docs": "docs" });
  eleventyConfig.addPassthroughCopy("src/projects/**/*.{jpg,png,pdf,mp4}");
  eleventyConfig.addPassthroughCopy("src/assets/{img,fonts,js}");
  eleventyConfig.addPassthroughCopy("src/assets/css");
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico", "src/site.webmanifest": "site.webmanifest", "src/CNAME": "CNAME" });

  // Images responsives : AVIF + WebP + JPEG, avec largeur et hauteur
  eleventyConfig.addShortcode("image", async function (src, alt, sizes = "100vw", cls = "", eager = false) {
    const file = path.join("src", src);
    const meta = await Image(file, {
      widths: [400, 800, 1200, 1600],
      formats: ["avif", "webp", "jpeg"],
      outputDir: "_site/img/",
      urlPath: "/img/",
    });
    return Image.generateHTML(meta, {
      alt,
      sizes,
      ...(cls ? { class: cls } : {}),
      loading: eager ? "eager" : "lazy",
      decoding: "async",
      ...(eager ? { fetchpriority: "high" } : {}),
    });
  });

  // Lien vers la même page dans l'autre langue
  eleventyConfig.addFilter("altUrl", function (collection, key, lang) {
    const p = collection.find((x) => x.data.key === key && x.data.lang === lang);
    return p ? p.url : lang === "en" ? "/en/" : "/";
  });

  // Visibilité des activités (src/_data/activities.json)
  const visible = (acts, id) => acts.items.some((a) => a.id === id && a.visible);
  eleventyConfig.addFilter("isOn", visible);
  eleventyConfig.addFilter("shown", (acts, level) => acts.items.filter((a) => a.visible && a.url && (!level || a.level === level)));
  eleventyConfig.addFilter("actName", (a, acts, lang) => {
    const parent = a.parent && acts.items.find((p) => p.id === a.parent && p.visible);
    return parent ? `${parent[lang].name} — ${a[lang].name}` : a[lang].name;
  });
  eleventyConfig.addFilter("actList", (acts, lang) =>
    acts.items.filter((a) => a.visible && a.url).map((a) => `${a[lang].name} (${a[lang].short})`).join(", "));
  // Lignes de texte liées à une activité : { "act": "id", "t": "texte" }
  eleventyConfig.addFilter("lines", (items, acts) =>
    items.filter((i) => typeof i === "string" || visible(acts, i.act)).map((i) => (typeof i === "string" ? i : i.t)));
  // Les logos des activités masquées ne sont pas publiés
  eleventyConfig.on("eleventy.after", () => {
    const { items } = JSON.parse(fs.readFileSync("src/_data/activities.json", "utf8"));
    for (const a of items) if (!a.visible && a.logo) fs.rmSync(`_site/assets/img/${a.logo}`, { force: true });
  });

  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
