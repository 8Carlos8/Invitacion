/* Comprobaciones estructurales sin dependencias. Ejecutar: node verify.cjs */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const html = read("index.html");
const app = read("app.js");
const config = vm.runInNewContext(`${read("config.js")}\nEVENT_CONFIG;`);
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, "No debe haber identificadores HTML duplicados");
for (const match of html.matchAll(/data-copy="([^"]+)"/g)) {
  assert.equal(typeof config.copy[match[1]], "string", `Falta texto: ${match[1]}`);
  assert.ok(config.copy[match[1]].trim());
}
for (const match of app.matchAll(/\$\("#([\w-]+)"\)/g)) {
  assert.ok(ids.includes(match[1]), `Selector sin elemento: ${match[1]}`);
}
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (/^(https?:|data:)/.test(match[1])) continue;
  assert.ok(fs.existsSync(path.join(__dirname, match[1])), `Recurso faltante: ${match[1]}`);
}
for (const match of html.matchAll(/<use[^>]+href="#([^"]+)"/g)) {
  assert.ok(ids.includes(match[1]), `Símbolo SVG faltante: ${match[1]}`);
}
function checkFrozen(value) {
  assert.ok(Object.isFrozen(value), "La configuración debe ser inmutable en todos sus niveles");
  Object.values(value).forEach((child) => { if (child && typeof child === "object") checkFrozen(child); });
}
checkFrozen(config);
assert.equal(new Date(config.dateTime).toISOString(), "2027-01-09T23:00:00.000Z");
assert.equal(new Intl.DateTimeFormat("en-GB", { timeZone: config.timeZone, hour: "2-digit", minute: "2-digit" })
  .format(new Date(config.dateTime)), "17:00");
assert.equal(config.theme.rose, "#eabecf");
assert.equal(config.location.coordinates, null, "No se debe inventar una ubicación");
assert.equal(config.resources.audio, "", "No se debe solicitar un MP3 inexistente");
assert.ok(!/<form\b/i.test(html), "La invitación no debe pedir confirmación");
assert.ok(!/localStorage|URLSearchParams|fetch\(/.test(app), "No debe recopilar invitados ni consultar un backend");
assert.ok(!/<script[^>]+src="https?:/i.test(html), "La apertura debe funcionar sin CDN");
console.log("OK: configuración inmutable, fecha/zona, color, recursos, textos, selectores, SVG y alcance sin RSVP.");
console.log("Límite: comprobaciones estructurales; no sustituyen una revisión visual o interacción en navegador.");
