/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
for (const ext of [".ts", ".tsx"]) require.extensions[ext] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
};
const { videoEmbed, ParashaContent } = require("../app/parasha/content-media.tsx");
assert.match(videoEmbed("https://youtu.be/dQw4w9WgXcQ"), /^https:\/\/www\.youtube-nocookie\.com\/embed\//);
assert.equal(videoEmbed("https://vimeo.com/12345"), "https://player.vimeo.com/video/12345");
for (const url of ["javascript:alert(1)", "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ", "https://vimeo.com/123/evil", "http://vimeo.com/123"]) assert.equal(videoEmbed(url), null);
const html = renderToStaticMarkup(React.createElement(ParashaContent, { value: 'Antes\n\n![Torá](https://example.supabase.co/storage/v1/object/public/parasha/a.jpg)\n\n[video](https://vimeo.com/12345)\n\nDespués\n\n<script>alert(1)</script>' }));
assert.ok(html.indexOf("Antes") < html.indexOf("<img") && html.indexOf("<img") < html.indexOf("<iframe") && html.indexOf("<iframe") < html.indexOf("Después"));
assert.ok(!html.includes("<script>"));
const invalid = renderToStaticMarkup(React.createElement(ParashaContent, {value:'![x](https://evil.example/a.jpg)\n\n[video](https://evil.example/v)'}));
assert.ok(!invalid.includes('<img') && !invalid.includes('<iframe'));
const sql = fs.readFileSync(path.join(__dirname, "../supabase/migrations/202611290001_parasha_library.sql"), "utf8");
const portionSection = sql.split("insert into public.parasha_portions (slug,name,book_slug,position) values")[1].split("on conflict")[0];
const portions = [...portionSection.matchAll(/\('([a-z-]+)','[^']+','([a-z-]+)',(\d+)\)/g)];
assert.equal(portions.length,54);assert.equal(new Set(portions.map(row=>row[1])).size,54);assert.equal(new Set(portions.map(row=>row[2])).size,5);assert.ok(portions.every((row,i)=>Number(row[3])===i+1));
for (const value of ["בראשית","שמות","ויקרא","במדבר","דברים","Génesis","Vayikrá"]) assert.ok(sql.includes(value));
assert.ok(sql.includes("portion_slug text primary key"));
assert.ok(sql.includes("status = 'published'"));
assert.ok(sql.includes("revoke insert, update, delete"));
const { ParashaDirectory } = require("../app/parasha/parasha-directory.tsx");
const props = { entries: [], categories: [], settings: { title: "Parashat", index_title: "Parashot", all_label: "Todas", index_visible: true }, books: [{slug:"bereshit",name:"Bereshit — Génesis",hebrew:"בראשית",position:1}], portions: [{slug:"bereshit",name:"Bereshit",book_slug:"bereshit",position:1}], summaries: [], initialCategory: "bereshit" };
const navigation = renderToStaticMarkup(React.createElement(ParashaDirectory, props));
assert.ok(navigation.includes("בראשית") && navigation.includes('aria-expanded="true"'));
assert.ok(navigation.includes("Todavía no hay un resumen publicado"));
assert.ok(!navigation.includes("Ver más"));
const { LibraryAdmin } = require("../app/admin/parasha/library-admin.tsx");
const admin = renderToStaticMarkup(React.createElement(LibraryAdmin, { entries: [], onEdit(){}, onCreate(){}, onPatch(){}, onDelete(){}, onDuplicate(){} }));
assert.ok(admin.includes("Biblioteca de parashot") && admin.includes("Resumen principal de la parashá") && admin.includes("Artículos y comentarios"));
async function testDuplicate() {
  const Module = require("node:module");
  const originalLoad = Module._load;
  let authorized = false, inserted;
  const original = { id:"original", slug:"reflexion", title:"Reflexión", category:"bereshit", status:"published", published_at:"2026-01-01", deleted_at:null, review_status:"approved" };
  Module._load = function(request, parent) {
    if (parent?.filename.endsWith("parasha-duplicate\\route.ts") || parent?.filename.endsWith("parasha-duplicate/route.ts")) {
      if (request.endsWith("/admin-auth")) return { isAdminSession: async () => authorized };
      if (request.endsWith("/parasha-cms")) return { normalizeParasha: value => value };
      if (request.endsWith("/supabase-cms")) return { adminCms: () => ({from: () => ({select: () => ({eq: () => ({is: () => ({maybeSingle: async () => ({data: original})})})}), insert: row => { inserted = row; return {select: () => ({single: async () => ({data:row})})}; }})}) };
    }
    return originalLoad.apply(this, arguments);
  };
  try {
    const route = require("../app/api/admin/parasha-duplicate/route.ts");
    const request = () => new Request("http://localhost", {method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id:"original"})});
    assert.equal((await route.POST(request())).status, 401);
    assert.equal(inserted, undefined);
    authorized = true;
    assert.equal((await route.POST(request())).status, 200);
    assert.equal(inserted.status,"draft");assert.equal(inserted.category,"bereshit");assert.notEqual(inserted.id,original.id);assert.notEqual(inserted.slug,original.slug);assert.equal(inserted.published_at,null);
  } finally { Module._load = originalLoad; }
}
testDuplicate().then(() => console.log("Pruebas locales con datos simulados: correctas.")).catch(error => { console.error(error); process.exitCode = 1; });
