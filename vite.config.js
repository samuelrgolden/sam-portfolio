import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/* Multi-page static site: one HTML file per page, no router. Netlify serves
   /projects/ from projects/index.html and so on. To add a page, add an HTML
   file here, an entry in src/pages/, and a link in MENU (src/data/site.js).

   A project write-up is the same thing: projects/<slug>/index.html, a
   three-line src/pages/<slug>.jsx, and the words in
   src/content/projects/<slug>.md. */
const page = (p) => resolve(import.meta.dirname, p);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        home: page("index.html"),
        projects: page("projects/index.html"),
        experience: page("experience/index.html"),
        resume: page("resume/index.html"),
        cambio: page("projects/cambio/index.html"),
        "cambio-rules": page("projects/cambio/rules/index.html"),
        "light-pollution": page("projects/light-pollution/index.html"),
        "mer-de-glace": page("projects/mer-de-glace/index.html"),
        "pairs-trading": page("projects/pairs-trading/index.html"),
      },
    },
  },
});
