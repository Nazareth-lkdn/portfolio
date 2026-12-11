import path from "node:path";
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
      class: cls || undefined,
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

  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
