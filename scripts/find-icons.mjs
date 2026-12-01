// Repère les icônes probables dans l'export AssetRipper et génère une galerie HTML pour les trier.
//
// Usage (depuis la racine du projet) :
//   node scripts/find-icons.mjs extraction
//
// Résultat :
//   extraction/_icons/            copies des PNG carrés de 32 à 512 px (les icônes, en général)
//   extraction/_icons/index.html  galerie à ouvrir dans le navigateur pour repérer les noms

import { readdir, readFile, mkdir, copyFile, writeFile, open } from "node:fs/promises";
import { join, basename, relative } from "node:path";

const root = process.argv[2] ?? "extraction";
const outDir = join(root, "_icons");
const MIN = 32;
const MAX = 512;

// Lit largeur/hauteur dans l'en-tête PNG (octets 16 à 23), sans dépendance.
async function pngSize(file) {
    const fh = await open(file, "r");
    try {
        const buf = Buffer.alloc(24);
        await fh.read(buf, 0, 24, 0);
        if (buf.toString("ascii", 1, 4) !== "PNG") return null;
        return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    } finally {
        await fh.close();
    }
}

async function* walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const p = join(dir, entry.name);
        if (entry.isDirectory()) {
            if (p !== outDir) yield* walk(p);
        } else if (entry.name.toLowerCase().endsWith(".png")) yield p;
    }
}

await mkdir(outDir, { recursive: true });
const found = [];
const seen = new Set();

for await (const file of walk(root)) {
    const size = await pngSize(file);
    if (!size || size.w !== size.h || size.w < MIN || size.w > MAX) continue;
    let name = basename(file);
    // Deux fichiers peuvent porter le même nom dans des dossiers différents.
    if (seen.has(name.toLowerCase())) name = name.replace(/\.png$/i, `__${seen.size}.png`);
    seen.add(name.toLowerCase());
    await copyFile(file, join(outDir, name));
    found.push({ name, size: size.w, from: relative(root, file) });
}

found.sort((a, b) => a.name.localeCompare(b.name));

const html = `<!doctype html><meta charset="utf-8"><title>Icônes (${found.length})</title>
<style>
body{font-family:system-ui;background:#111;color:#ddd;margin:1rem}
input{padding:.5rem;width:20rem;margin-bottom:1rem}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:.5rem}
figure{margin:0;background:#1c1c1c;padding:.5rem;text-align:center;font-size:11px;word-break:break-all}
img{width:64px;height:64px;object-fit:contain;image-rendering:auto}
</style>
<h1>${found.length} icônes candidates</h1>
<input id="q" placeholder="Filtrer par nom…" autofocus>
<div class="g">${found
        .map((f) => `<figure title="${f.from}"><img src="${encodeURI(f.name)}" loading="lazy"><figcaption>${f.name}<br>${f.size}px</figcaption></figure>`)
        .join("")}</div>
<script>
q.oninput=()=>{const v=q.value.toLowerCase();for(const f of document.querySelectorAll('figure'))f.hidden=!f.textContent.toLowerCase().includes(v)}
</script>`;

await writeFile(join(outDir, "index.html"), html);
console.log(`${found.length} icônes copiées dans ${outDir}`);
console.log(`Ouvre ${join(outDir, "index.html")} dans ton navigateur.`);