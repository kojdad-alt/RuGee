// Lektvary do výpravy. Kupují se ve Vylepšení za duše (ne u kupce za zlaťáky) a pijí se ve hře
// klávesami ě š č ř ž nebo klepnutím na pás vpravo. Zásoba je na profilu, do náhody vln nepatří.
// leceni vrátí díl životů, sila na chvíli znásobí rány (v zasah, ne natrvalo na hrdinovi), stit zastaví
// jednu ránu od nepřítele přes hrdina.stitHotov, rychlost na chvíli zrychlí krok, regenerace léčí postupně.
// strop = kolik jich jde mít u sebe. ikona = lahvička, ne cizí sprite.

export const PORADI_LEKTVARU = ['leceni', 'sila', 'stit', 'rychlost', 'regenerace'];

export const LEKTVARY = {
  leceni: { klavesa: 'ě', cena: 20, strop: 12, lecba: 0.4, ikona: 'lahevLeceni' },
  sila: { klavesa: 'š', cena: 30, strop: 12, sila: 0.4, trvani: 12, ikona: 'lahevSila' },
  stit: { klavesa: 'č', cena: 25, strop: 12, ikona: 'lahevStit' },
  rychlost: { klavesa: 'ř', cena: 28, strop: 8, rychlost: 0.35, trvani: 10, ikona: 'lahevRychlost' },
  regenerace: { klavesa: 'ž', cena: 24, strop: 8, podil: 0.03, trvani: 8, ikona: 'lahevRegenerace' },
};

export const KLAVESA_LEKTVARU = Object.fromEntries(PORADI_LEKTVARU.map((id) => [LEKTVARY[id].klavesa, id]));

// Zásoba jen se známými lektvary, celé číslo od 0 do stropu. Rozbité nebo chybějící = 0.
export function platneLektvary(z) {
  const o = z && typeof z === 'object' && !Array.isArray(z) ? z : {};
  const ven = {};
  for (const id of PORADI_LEKTVARU) {
    const n = Number(o[id]);
    ven[id] = Number.isFinite(n) ? Math.min(LEKTVARY[id].strop, Math.max(0, Math.floor(n))) : 0;
  }
  return ven;
}
