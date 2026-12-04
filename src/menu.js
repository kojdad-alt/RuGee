// Hlavní menu: pixelové logo, tlačítka a záložky. Jen DOM a vstup, pravidla hry sem nepatří.
// Novou záložku přidáš do ZALOZKY (nazev + vypln(panel)), tlačítko i ovládání šipkami se udělají samy.
// Tlačítka, která záložka do panelu přidá, jdou taky vybírat šipkami a Enterem.
import { sprity } from './sprity.js';
import { TRIDY, ZBRANE, BOSSOVE, platnaTrida, silaHrozby, obtiznostMapy, poradiBossu, KOUZLA, kouzlaTridy } from './hra.js';
import {
  nactiRekord, nactiTridu, ulozTridu, nactiDuse, ulozDuse, nactiNastaveni, ulozNastaveni, nactiSbirku, nactiMapu, ulozMapu,
  odemceneMapy, zajistiProfily, seznamProfilu, aktivniProfil, vytvorProfil, prejmenujProfil, prepniProfil, smazProfil,
  dataProfilu, importujProfil, prehledProfilu, prehledDat, volneJmeno, MAX_PROFILU, MAX_JMENA, nactiPety,
} from './ulozeni.js';
import { kodProfilu, souborProfilu, nazevSouboru, prectiKod, PRIPONA_SOUBORU, MAX_DELKA_KODU } from './prenos.js';
import { MAPY, PORADI_MAP, ODEMKNUTI_MAPY, predchoziMapa } from './mapy.js';
import { nahledMapy, kresliPodlahu } from './louka.js';
import { vyplnStrom, klavesaStromu } from './strom.js';
import { vyplnPety } from './lihen.js';
import { PETY, petDoHry } from './pety.js';
import {
  VYBAVA, PORADI_SAD, PORADI_SLOTU, SLOTY, VSECHNY_KUSY, RARITY_VYBAVY, EFEKTY_VYBAVY, idKusu, vytvorKus, radkyStatu,
  popisEfektu, popisSady,
} from './vystroj.js';
import { odemkniZvuk, zvukOdmitnuti, zvukHry, nastavZvuk, ukazkaHudby, zadostiOken } from './zvuk.js';
import { stav as stavAplikace, pridejNaPlochu, priZmene as priZmeneAplikace } from './aplikace.js';
import { nastavRezimSvetel, stavSvetel, priZmeneSvetel } from './osvetleni.js';
import { nakresliText, STYL_LOGA, STYL_PERGAMEN, pixelovyNadpis, prizpusobNadpisy } from './pismo.js';
import {
  t, pripojTexty, procenta, datum, hodnota, nastavJazyk, aktualniJazyk, jazykProhlizece, priZmeneJazyka, prelozStranku, JAZYKY,
} from './texty.js';
import { stavOvladace, priZmeneOvladace, znackaTlacitka, jenOvladac, mysVybira } from './ovladac.js';
import { REZIMY_BAREV, nastavBarvy, rezimBarev, priZmeneBarev } from './barvy.js';
import { ukazkaVzoru } from './vzory.js';

// Nastavení (čísla poškození, hlasitost efektů a hudby, ztlumení, světla, jazyk, barvy): načte se z prohlížeče, mění ho
// Nastavení nebo pauza (a klávesa N). Hlasitosti se hned předají zvuku. Jazyk se při prvním spuštění vezme z prohlížeče
// a uloží, ať se nemění s ním. Nastaví se dřív než profily, ať má první profil jméno ve zvoleném jazyce.
let nastaveni = nactiNastaveni();
if (!nastaveni.jazyk) {
  nastaveni = { ...nastaveni, jazyk: jazykProhlizece() };
  ulozNastaveni(nastaveni);
}
nastavJazyk(nastaveni.jazyk);
nastavZvuk(nastaveni);
nastavRezimSvetel(nastaveni.svetla);
nastavBarvy(nastaveni.barvy);

// Profily: při prvním spuštění se stará uložení převedou do prvního profilu (ulozeni.js), pak se načte zvolený.
zajistiProfily();

// Zvolená třída hrdiny: načte se z prohlížeče (ze zvoleného profilu) a mění se v záložce Postavy. Hra ji bere při startu.
let trida = nactiTridu();

export function zvolenaTrida() {
  return trida;
}

// Zvolená mapa: načte se z prohlížeče a mění se v záložce Mapy (jen na odemčenou). Hra ji bere při startu.
let mapa = nactiMapu();

export function zvolenaMapa() {
  return mapa;
}

export function cislaPoskozeni() {
  return nastaveni.cislaPoskozeni;
}

// Přehled výbavy vlevo dole sbalený jen na lištu zbraní (klávesa V nebo Tab, Y na ovladači, tlačítko v rohu
// přehledu, přepínač v Nastavení a v pauze). Uloží se jako ostatní nastavení.
export function sbalenaVybava() {
  return nastaveni.sbalenaVybava;
}

export function prepniSbalenouVybavu() {
  nastaveni = { ...nastaveni, sbalenaVybava: !nastaveni.sbalenaVybava };
  ulozNastaveni(nastaveni);
  return nastaveni.sbalenaVybava;
}

export function formatCas(s) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

// Pevná mezera před %, ať se procenta neodtrhnou od čísla (+6,5 % zbroj). V angličtině mezera před % není.
const pevne = (text) => text.replace(/ %/g, ' %');

function prvek(znacka, trida = '', text = null) {
  const e = document.createElement(znacka);
  if (trida) e.className = trida;
  if (text !== null) e.textContent = text;
  return e;
}

// Zvětšená kopie spritu jako obrázek do stránky (originál zůstává pro kreslení hry).
export function obrazekSpritu(jmeno, meritko = 4) {
  const zdroj = sprity[jmeno];
  const c = prvek('canvas', 'pixel');
  c.width = zdroj.width;
  c.height = zdroj.height;
  c.getContext('2d').drawImage(zdroj, 0, 0);
  c.style.width = `${zdroj.width * meritko}px`;
  c.style.height = `${zdroj.height * meritko}px`;
  return c;
}

// Ikona mapy do cedulky v menu: kousek podlahy té mapy 8×8 s tmavým obrysem, ve stejném měřítku jako sprity.
// Z podlahy 64×64 se vezme výřez s největším kontrastem (květina v trávě, láva ve skále, krystal v jeskyni),
// ať je mapa poznat i tam, kde je podlaha tmavá.
const ikonyMap = new Map();

function vyrezMapy(id) {
  if (ikonyMap.has(id)) return ikonyMap.get(id);
  const S = 64;
  const podlaha = document.createElement('canvas');
  podlaha.width = S;
  podlaha.height = S;
  const g = podlaha.getContext('2d');
  g.imageSmoothingEnabled = false;
  kresliPodlahu(g, id, 0, 0, S, S, 16);
  const data = g.getImageData(0, 0, S, S).data;
  const jas = (x, y) => {
    const i = (y * S + x) * 4;
    return 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
  };
  let nej = [0, 0, -1];
  for (let y = 0; y <= S - 8; y += 2) {
    for (let x = 0; x <= S - 8; x += 2) {
      let soucet = 0;
      let ctverce = 0;
      for (let dy = 0; dy < 8; dy++) {
        for (let dx = 0; dx < 8; dx++) {
          const j = jas(x + dx, y + dy);
          soucet += j;
          ctverce += j * j;
        }
      }
      const prumer = soucet / 64;
      const skore = Math.sqrt(Math.max(0, ctverce / 64 - prumer * prumer)) + prumer * 0.25;
      if (skore > nej[2]) nej = [x, y, skore];
    }
  }
  const vyrez = [podlaha, nej[0], nej[1]];
  ikonyMap.set(id, vyrez);
  return vyrez;
}

export function ikonaMapy(id, meritko = 3) {
  const [podlaha, x, y] = vyrezMapy(id);
  const c = prvek('canvas', 'pixel');
  c.width = 10;
  c.height = 10;
  const o = c.getContext('2d');
  o.fillStyle = '#140c08';
  o.fillRect(0, 0, 10, 10);
  o.drawImage(podlaha, x, y, 8, 8, 1, 1, 8, 8);
  c.style.width = `${10 * meritko}px`;
  c.style.height = `${10 * meritko}px`;
  return c;
}

// Výklenek na kartě: sprite postavy stojí na prkně podlahy (Postavy, Profil).
function portret(jmeno, meritko = 5) {
  const vyklenek = prvek('span', 'trida-portret');
  vyklenek.append(obrazekSpritu(jmeno, meritko));
  return vyklenek;
}

// Karta třídy je tlačítko: klik (nebo Enter) třídu zvolí a uloží, zvolená karta má mosazné kování a cedulku.
function vyplnPostavy(panel) {
  const mrizka = prvek('div', 'mrizka-trid');
  const karty = Object.entries(TRIDY).map(([id, tr]) => {
    const karta = prvek('button', 'trida');
    karta.type = 'button';
    karta.dataset.trida = id;
    const zbran = ZBRANE[tr.zbran];
    const zacina = prvek('small', 'trida-zbran', t('menu.postavy.zacina'));
    zacina.append(obrazekSpritu(zbran.ikona, 2), prvek('span', '', zbran.nazev));
    const schopnosti = prvek('small', 'trida-schopnosti');
    const klavesy = ['Z', 'X', 'C'];
    kouzlaTridy(id).forEach((kid, i) => {
      const kus = prvek('span', '');
      kus.append(obrazekSpritu(KOUZLA[kid].ikona, 2), document.createTextNode(` ${klavesy[i]} ${t(`kouzla.${kid}.nazev`)}`));
      schopnosti.append(kus);
    });
    const text = prvek('span', 'trida-text');
    text.append(
      prvek('b', '', tr.nazev),
      zacina,
      prvek('small', 'trida-vyhoda', tr.vyhoda),
      schopnosti,
      prvek('small', '', tr.popis),
    );
    karta.append(portret(id), text, prvek('span', 'trida-stitek', t('menu.zvoleno')));
    karta.addEventListener('click', () => {
      trida = platnaTrida(id);
      ulozTridu(trida);
      zvukHry('vyber');
      oznacZvolenou();
    });
    return karta;
  });
  function oznacZvolenou() {
    for (const k of karty) {
      const zvolena = k.dataset.trida === trida;
      k.classList.toggle('zvolena', zvolena);
      k.setAttribute('aria-pressed', String(zvolena));
    }
  }
  oznacZvolenou();
  mrizka.append(...karty);
  panel.append(prvek('p', 'podtitul', t('menu.postavy.podtitul')), mrizka);
}

// Pruh postupu: zapuštěný, dílků je tolik, kolik je celkem (mapy po minutách, sbírka po kusech).
function pruhPostupu(trida, hodnota, celkem, dilku = celkem) {
  const pruh = prvek('span', `pruh-postupu ${trida}`.trim());
  pruh.style.setProperty('--dilku', String(Math.max(1, dilku)));
  const vypln = prvek('i');
  vypln.style.width = `${celkem > 0 ? Math.min(100, (hodnota / celkem) * 100) : 0}%`;
  pruh.append(vypln);
  return pruh;
}

// Řádek karty s pixelovou ikonou vlevo (boss, lebka obtížnosti, zámek).
function radekSIkonou(trida, ikona, ...obsah) {
  const r = prvek('small', `s-ikonou ${trida}`.trim());
  const misto = prvek('span', 'ikona-radku');
  misto.append(ikona);
  r.append(misto, ...obsah);
  return r;
}

// Karta mapy je tlačítko jako karta třídy: náhled podlahy s nepřáteli v dřevěném okénku, jméno v barvě mapy, popis,
// hlavní boss (s jeho spritem), o kolik je mapa těžší a rekord. Zamčená karta má přes náhled zámek, říká, co ji
// odemkne, a pruhem ukazuje, kolik z potřebného času už hráč na předchozí mapě vydržel. Klik na ni jen zatřese.
function vyplnMapy(panel) {
  const odemcene = odemceneMapy();
  const mrizka = prvek('div', 'mrizka-map');
  const karty = PORADI_MAP.map((id) => {
    const m = MAPY[id];
    const odemcena = odemcene.includes(id);
    const karta = prvek('button', odemcena ? 'trida mapa' : 'trida mapa zamcena');
    karta.type = 'button';
    karta.dataset.mapa = id;
    karta.style.setProperty('--mapa', m.barva);
    const okno = prvek('span', 'mapa-nahled');
    const nahled = nahledMapy(id);
    nahled.classList.add('pixel');
    okno.append(nahled);
    if (!odemcena) okno.append(obrazekSpritu('zamek', 4));
    const text = prvek('span', 'trida-text');
    text.append(prvek('b', '', m.nazev), prvek('small', 'mapa-popis', m.popis));
    const boss = poradiBossu(id)[0];
    const jmenoBosse = prvek('span', '', t('menu.mapy.boss'));
    jmenoBosse.append(prvek('em', '', BOSSOVE[boss].nazev));
    text.append(radekSIkonou('mapa-boss', obrazekSpritu(boss, 1), jmenoBosse));
    const ob = obtiznostMapy(id);
    if (ob.zivoty > 1 || ob.poskozeni > 1) {
      // pevná mezera, ať se % neodtrhne od čísla
      const procent = (x) => pevne(`+${procenta(Math.round((x - 1) * 100))}`);
      text.append(radekSIkonou('mapa-obtiznost', obrazekSpritu('lebka', 2),
        prvek('span', '', t('menu.mapy.tezsi', { zivoty: procent(ob.zivoty), poskozeni: procent(ob.poskozeni) }))));
    }
    const rekord = nactiRekord(id);
    if (odemcena) {
      const radek = prvek('small', 'mapa-rekord', rekord ? t('menu.mapy.rekord') : t('menu.mapy.bezRekordu'));
      if (rekord) radek.append(prvek('em', '', formatCas(rekord.cas)));
      text.append(radek);
    } else {
      const pred = predchoziMapa(id);
      const nejlepe = nactiRekord(pred)?.cas ?? 0;
      text.append(radekSIkonou('mapa-zamek', obrazekSpritu('zamek', 2),
        prvek('span', '', t('menu.mapy.zamceno', { cas: formatCas(ODEMKNUTI_MAPY), mapa: MAPY[pred].nazev }))));
      if (nejlepe > 0) {
        // Postup k odemčení: pruh rozdělený po minutách, vedle nejlepší čas na předchozí mapě.
        const postup = prvek('small', 'mapa-postup');
        const pruh = pruhPostupu('', nejlepe, ODEMKNUTI_MAPY, Math.round(ODEMKNUTI_MAPY / 60));
        postup.append(pruh, prvek('span', '', t('menu.mapy.postup', { nejlepe: formatCas(nejlepe), cil: formatCas(ODEMKNUTI_MAPY) })));
        text.append(postup);
      }
    }
    karta.append(okno, text, prvek('span', 'trida-stitek', t('menu.zvoleno')));
    karta.setAttribute('aria-label', `${m.nazev}${odemcena ? '' : t('menu.mapy.zamcenoAria')}`);
    karta.addEventListener('click', () => {
      if (!odemcena) {
        odemkniZvuk();
        zvukOdmitnuti();
        karta.classList.remove('zatrast');
        void karta.offsetWidth;
        karta.classList.add('zatrast');
        return;
      }
      mapa = id;
      ulozMapu(id);
      zvukHry('vyber');
      oznacZvolenou();
    });
    return karta;
  });
  function oznacZvolenou() {
    for (const k of karty) {
      const zvolena = k.dataset.mapa === mapa;
      k.classList.toggle('zvolena', zvolena);
      k.setAttribute('aria-pressed', String(zvolena));
    }
  }
  oznacZvolenou();
  mrizka.append(...karty);
  panel.append(
    prvek('p', 'podtitul', t('menu.mapy.podtitul', { cas: formatCas(ODEMKNUTI_MAPY) })),
    mrizka,
  );
}

// 1–4 duše, jinak duší (0 duší, 5 duší): jen slovo, číslo se píše před něj.
export function pocetDusi(kolik) {
  return t('tvary.duse', { n: kolik });
}

// Sbírka výbavy bossů: co hráč kdy našel (v nejlepší raritě), sada po sadě. Nahoře pruh, kolik je objeveno.
// Sada je destička v tenkém rámu s truhlou bosse, čtyři kusy jsou 2×2 jako sloty výbavy ve hře, rámeček kusu
// má barvu nejlepší nalezené rarity. Neobjevený kus je jen stín a ???. Dole bonusy za 2 a 4 kusy se štítky.
function vyplnSbirku(panel) {
  const sbirka = nactiSbirku();
  const objeveno = Object.keys(sbirka).length;
  const stav = prvek('div', 'sbirka-stav');
  const text = prvek('span', '', t('menu.sbirka.objeveno'));
  text.append(prvek('b', '', String(objeveno)), t('menu.sbirka.zCelkem', { n: VSECHNY_KUSY.length }));
  stav.append(text, pruhPostupu('sbirka-pruh', objeveno, VSECHNY_KUSY.length));
  panel.append(
    prvek('p', 'podtitul', t('menu.sbirka.podtitul')),
    stav,
  );
  for (const boss of PORADI_SAD) {
    const sada = VYBAVA[boss];
    const nalezeno = PORADI_SLOTU.filter((slot) => sbirka[idKusu(boss, slot)]).length;
    const blok = prvek('section', `sbirka-sada${nalezeno === PORADI_SLOTU.length ? ' cela' : ''}`);
    const hlava = prvek('div', 'sbirka-hlava');
    const truhla = obrazekSpritu(sprity[`truhla_${boss}`] ? `truhla_${boss}` : 'truhla', 2);
    hlava.append(truhla, prvek('b', '', sada.sada), prvek('span', 'sbirka-pocet', `${nalezeno}/${PORADI_SLOTU.length}`));
    const efekt = prvek('small', 'sbirka-efekt');
    efekt.append(prvek('b', '', `${EFEKTY_VYBAVY[sada.efekt].nazev}: `), pevne(popisEfektu(boss, 1)));
    blok.append(hlava, efekt);
    const mrizka = prvek('div', 'sbirka-mrizka');
    for (const slot of PORADI_SLOTU) {
      const id = idKusu(boss, slot);
      const rarita = sbirka[id];
      const kus = rarita ? vytvorKus(boss, slot, rarita) : null;
      const dlazdice = prvek('div', `sbirka-kus ${kus ? `rarita-${rarita}` : 'neznamy'}`);
      const vyklenek = prvek('span', 'sbirka-vyklenek');
      const obr = obrazekSpritu(id, 4);
      if (!kus) obr.classList.add('stin');
      vyklenek.append(obr);
      const popis = prvek('span', 'sbirka-text');
      popis.append(prvek('b', '', kus ? kus.nazev : '???'), prvek('small', '', kus ? `${SLOTY[slot].nazev} · ${RARITY_VYBAVY[rarita].nazev}` : SLOTY[slot].nazev));
      if (kus) popis.append(prvek('small', 'sbirka-staty', pevne(radkyStatu(kus.staty).join(', '))));
      dlazdice.append(vyklenek, popis);
      mrizka.append(dlazdice);
    }
    const bonusy = prvek('div', 'sbirka-bonusy');
    for (const radek of popisSady(boss)) {
      const dvojtecka = radek.indexOf(':');
      const b = prvek('small', 'sbirka-bonus');
      b.append(prvek('span', 'sbirka-bonus-stitek', radek.slice(0, dvojtecka)), pevne(radek.slice(dvojtecka + 1).trim()));
      bonusy.append(b);
    }
    blok.append(mrizka, bonusy);
    panel.append(blok);
  }
}

// Rekordy: každá mapa má svou destičku. Hlavička: ikona mapy (kousek její podlahy), jméno v barvě mapy a kdy.
// Vlevo nejdelší přežití velkým pixelovým písmem jako nadpisy, vpravo postava (se spritem), hrozba, úroveň
// a zabití. Mapa bez rekordu to jen řekne, zamčená má šedou ikonu, zámek a co ji odemkne.
function vyplnRekordy(panel) {
  const odemcene = odemceneMapy();
  panel.append(prvek('p', 'podtitul', t('menu.rekordy.podtitul', { jmeno: aktivniProfil().jmeno })));
  for (const id of PORADI_MAP) {
    const odemcena = odemcene.includes(id);
    const rekord = odemcena ? nactiRekord(id) : null;
    const blok = prvek('section', `rekord-mapy${odemcena ? '' : ' zamcena'}${rekord ? '' : ' prazdna'}`);
    blok.style.setProperty('--mapa', MAPY[id].barva);
    const hlava = prvek('div', 'rekord-hlava');
    hlava.append(ikonaMapy(id, 3), prvek('h3', '', MAPY[id].nazev));
    const kdy = rekord?.datum ? new Date(rekord.datum) : null;
    if (kdy && !Number.isNaN(kdy.getTime())) hlava.append(prvek('span', 'rekord-kdy', datum(kdy)));
    if (!odemcena) hlava.append(obrazekSpritu('zamek', 2));
    blok.append(hlava);
    if (!odemcena) blok.append(prvek('p', 'rekord-prazdny', t('menu.mapy.zamceno', { cas: formatCas(ODEMKNUTI_MAPY), mapa: MAPY[predchoziMapa(id)].nazev })));
    else if (!rekord) blok.append(prvek('p', 'rekord-prazdny', t('menu.rekordy.prazdny')));
    else blok.append(teloRekordu(rekord));
    panel.append(blok);
  }
}

function teloRekordu(rekord) {
  const telo = prvek('div', 'rekord-telo');
  const cas = prvek('div', 'rekord-cas');
  const cislo = prvek('span', 'rekord-cas-cislo');
  pixelovyNadpis(cislo, formatCas(rekord.cas), { min: 3, max: 4 });
  cas.append(prvek('small', '', t('menu.rekordy.nejdelsi')), cislo);
  const staty = prvek('dl', 'rekord-staty');
  const pridej = (nazev, hodnota, ikona = null) => {
    const dd = prvek('dd');
    if (ikona) dd.append(ikona);
    dd.append(String(hodnota));
    staty.append(prvek('dt', '', nazev), dd);
  };
  if (Object.hasOwn(TRIDY, rekord.trida ?? '')) pridej(t('udaje.postava'), TRIDY[rekord.trida].nazev, obrazekSpritu(rekord.trida, 2));
  // Starší rekordy hrozbu nemají, ta se dopočítá z času (každá minuta +1).
  pridej(t('udaje.hrozba'), Number.isInteger(rekord.hrozba) ? rekord.hrozba : silaHrozby(rekord.cas).uroven);
  pridej(t('udaje.uroven'), rekord.uroven ?? '–');
  pridej(t('udaje.zabito'), rekord.zabito ?? '–');
  telo.append(cas, staty);
  return telo;
}

// Ovládání po skupinách: [skupina, řádky [klávesy, co dělají]]. Texty jsou ve slovníku (menu.ovladani), klávesa
// v uvozovkách jako 'sipky' je slovo ze slovníku (menu.ovladani.klavesy), ostatní se píšou, jak jsou.
const OVLADANI = [
  ['pohyb', [
    [['W', 'A', 'S', 'D'], 'pohyb'],
    [['@sipky'], 'pohyb'],
    [['@tah'], 'pohybMobil'],
  ]],
  ['veHre', [
    [['ě', 'š', 'č', 'ř', 'ž'], 'lektvary'],
    [['Z', 'X', 'C'], 'kouzla'],
    [['F'], 'svatyne'],
    [['1', '2', '3'], 'vyber'],
    [['1', '2'], 'vybava'],
    [['R'], 'prehodit'],
    [['1–5'], 'kupec'],
    [['P', 'Esc'], 'pauza'],
    [['V', '@tab'], 'panel'],
    [['N'], 'zvuk'],
  ]],
  ['menu', [
    [['↑', '↓', 'Enter'], 'vyberMenu'],
    [['Esc'], 'zpetMenu'],
    [['R'], 'znovu'],
    [['M'], 'menuPoProhre'],
  ]],
];

// Ovladač (ovladac.js): [tlačítka, co dělají]. Značky tlačítek podle připojeného ovladače, texty ve slovníku
// (menu.ovladani.ovladac). Bez připojeného ovladače skupina jen řekne, jak ho připojit.
const OVLADANI_OVLADACE = [
  [['packa', 'kriz'], 'pohyb'],
  [['a'], 'potvrdit'],
  [['b'], 'zpet'],
  [['x'], 'prehodit'],
  [['start'], 'pauza'],
  [['y'], 'panel'],
  [['zpet'], 'zvuk'],
];

// Skupina v Ovládání, Nastavení a pauze: destička v tenkém rámu s nadpisem světlým pixelovým písmem.
export function skupina(nazev, trida = '') {
  const sekce = prvek('section', `skupina ${trida}`.trim());
  const nadpis = prvek('h3', 'skupina-nadpis');
  pixelovyNadpis(nadpis, nazev, { styl: STYL_PERGAMEN, min: 2, max: 2 });
  sekce.append(nadpis);
  return sekce;
}

// Přepínač je tlačítko: klik (nebo Enter) volbu otočí a hned uloží. Stejný je v Nastavení i v pauze.
export function prepinacNastaveni(klic, nazev) {
  const b = prvek('button', 'menu-tlacitko prepinac');
  b.type = 'button';
  b.dataset.nastaveni = klic;
  const stav = prvek('span', 'prepinac-stav');
  b.append(prvek('span', '', `${nazev}: `), stav);
  const ukaz = () => {
    const zapnuto = nastaveni[klic];
    stav.textContent = zapnuto ? t('menu.nastaveni.zapnuto') : t('menu.nastaveni.vypnuto');
    b.classList.toggle('vypnuto', !zapnuto);
    b.setAttribute('aria-pressed', String(zapnuto));
  };
  b.addEventListener('click', () => {
    nastaveni = { ...nastaveni, [klic]: !nastaveni[klic] };
    ulozNastaveni(nastaveni);
    zvukHry('prepinac', nastaveni[klic] ? 1 : 0);
    ukaz();
  });
  ukaz();
  return b;
}

// Světla (osvetleni.js): jedno tlačítko jako ostatní přepínače, klik nebo Enter střídá Auto → Zap → Vyp. Kontrolka:
// mosazná auto, zelená zapnutá, zhaslá rudá vypnutá. Pod ním jeden řádek, co se zrovna děje (svítí, prohlížeč
// neumí WebGL, pojistka je vypnula…). Stejné je v Nastavení i v pauze.
// Texty režimů a řádku pod tlačítkem jsou ve slovníku (menu.svetla.rezimy a menu.svetla.stav podle duvod ze stavSvetel).
const DALSI_REZIM = { auto: 'zap', zap: 'vyp', vyp: 'auto' };

export function prepinacSvetel() {
  const box = prvek('div', 'svetla-volba');
  const b = prvek('button', 'menu-tlacitko prepinac');
  b.type = 'button';
  b.dataset.nastaveni = 'svetla';
  const stavPrvek = prvek('span', 'prepinac-stav');
  b.append(prvek('span', '', `${t('menu.svetla.nazev')}: `), stavPrvek);
  const text = prvek('p', 'svetla-text');
  const ukaz = () => {
    const rezim = nastaveni.svetla;
    const { duvod } = stavSvetel();
    const texty = t('menu.svetla.stav');
    stavPrvek.textContent = t(`menu.svetla.rezimy.${rezim}`);
    b.classList.toggle('vypnuto', rezim === 'vyp');
    b.classList.toggle('auto', rezim === 'auto');
    b.setAttribute('aria-pressed', rezim === 'vyp' ? 'false' : rezim === 'zap' ? 'true' : 'mixed');
    text.textContent = rezim === 'vyp' ? texty.vypnuto : texty[duvod] ?? texty[rezim];
  };
  b.addEventListener('click', () => {
    nastaveni = { ...nastaveni, svetla: DALSI_REZIM[nastaveni.svetla] ?? 'auto' };
    ulozNastaveni(nastaveni);
    nastavRezimSvetel(nastaveni.svetla, { znovu: true });
    zvukHry('prepinac', nastaveni.svetla === 'vyp' ? 0 : 1);
    ukaz();
  });
  const odhlas = priZmeneSvetel(() => (box.isConnected ? ukaz() : odhlas()));
  ukaz();
  box.append(b, text);
  return box;
}

function zmenNastaveni(zmena) {
  nastaveni = { ...nastaveni, ...zmena };
  ulozNastaveni(nastaveni);
  nastavZvuk(nastaveni);
  for (const prvekZvuku of document.querySelectorAll('[data-zvuk]')) obnovy.get(prvekZvuku)?.();
}

// Jak se ovládání zvuku překreslí, když se nastavení změní jinde (klávesa N, druhé okno s ovládáním).
const obnovy = new WeakMap();
const KROK_HLASITOSTI = 10;
let ukazkaOd = 0;

// Řádek hlasitosti: název, −, pruh (klik nebo tah prstem ho nastaví po 5 %), procenta, +. Tlačítka mění o 10 %
// a jdou vybírat šipkami a Enterem. Změna se hned uloží a je slyšet krátká ukázka (hudba nejvýš 4× za sekundu).
function radekHlasitosti(klic, nazev) {
  const radek = prvek('div', 'hlasitost');
  radek.dataset.zvuk = klic;
  const minus = prvek('button', 'menu-tlacitko hlasitost-krok', '−');
  const plus = prvek('button', 'menu-tlacitko hlasitost-krok', '+');
  minus.type = 'button';
  plus.type = 'button';
  minus.setAttribute('aria-label', t('menu.zvuk.tiseji', { nazev }));
  plus.setAttribute('aria-label', t('menu.zvuk.hlasiteji', { nazev }));
  const pruh = prvek('span', 'hlasitost-pruh');
  pruh.setAttribute('role', 'slider');
  pruh.setAttribute('aria-label', t('menu.zvuk.hlasitost', { nazev }));
  pruh.setAttribute('aria-valuemin', '0');
  pruh.setAttribute('aria-valuemax', '100');
  const vypln = prvek('i');
  pruh.append(vypln);
  const cislo = prvek('b', 'hlasitost-cislo');
  const ukaz = () => {
    const v = nastaveni[klic];
    vypln.style.width = `${v}%`;
    cislo.textContent = v > 0 ? procenta(v) : t('menu.nastaveni.vypnuto');
    pruh.setAttribute('aria-valuenow', String(v));
    radek.classList.toggle('nula', v === 0);
  };
  const nastav = (v, krok) => {
    const nova = Math.min(100, Math.max(0, Math.round(v / krok) * krok));
    if (nova === nastaveni[klic]) return;
    odemkniZvuk();
    zmenNastaveni({ [klic]: nova });
    if (klic === 'efekty') zvukHry('ukazka');
    else if (performance.now() - ukazkaOd > 250) {
      ukazkaOd = performance.now();
      ukazkaHudby();
    }
  };
  minus.addEventListener('click', () => nastav(nastaveni[klic] - KROK_HLASITOSTI, KROK_HLASITOSTI));
  plus.addEventListener('click', () => nastav(nastaveni[klic] + KROK_HLASITOSTI, KROK_HLASITOSTI));
  const podlePrstu = (e) => {
    const r = pruh.getBoundingClientRect();
    if (r.width > 0) nastav(((e.clientX - r.left) / r.width) * 100, 5);
  };
  pruh.addEventListener('pointerdown', (e) => {
    pruh.setPointerCapture?.(e.pointerId);
    podlePrstu(e);
  });
  pruh.addEventListener('pointermove', (e) => {
    if (e.buttons) podlePrstu(e);
  });
  obnovy.set(radek, ukaz);
  ukaz();
  radek.append(prvek('span', 'hlasitost-nazev', nazev), minus, pruh, cislo, plus);
  return radek;
}

// Klávesa N a přepínač Zvuk: ztlumí všechno (efekty i hudbu), hlasitosti zůstanou. Vrací, jestli je teď ztlumeno.
export function prepniZtlumeni() {
  zmenNastaveni({ ztlumeno: !nastaveni.ztlumeno });
  return nastaveni.ztlumeno;
}

// Ovládání zvuku pro Nastavení i pauzu: Efekty, Hudba a přepínač Zvuk (N).
export function ovladaniZvuku() {
  const box = prvek('div', 'zvuk-nastaveni');
  box.dataset.zvuk = 'vse';
  const prepinac = prvek('button', 'menu-tlacitko prepinac');
  prepinac.type = 'button';
  const stav = prvek('span', 'prepinac-stav');
  // „(N)“ je klávesa, na dotykovém displeji se schová (.jen-klavesnice), dvojtečka zůstane
  prepinac.append(prvek('span', '', t('menu.zvuk.nazev')), prvek('span', 'jen-klavesnice', ' (N)'), jenOvladac('zpet'), prvek('span', '', ': '), stav);
  const ukaz = () => {
    const zapnuto = !nastaveni.ztlumeno;
    stav.textContent = zapnuto ? t('menu.zvuk.zapnuty') : t('menu.zvuk.vypnuty');
    prepinac.classList.toggle('vypnuto', !zapnuto);
    prepinac.setAttribute('aria-pressed', String(zapnuto));
    box.classList.toggle('ztlumeno', !zapnuto);
  };
  prepinac.addEventListener('click', () => {
    odemkniZvuk();
    prepniZtlumeni();
    if (!nastaveni.ztlumeno) zvukHry('ukazka');
  });
  obnovy.set(box, ukaz);
  ukaz();
  box.append(radekHlasitosti('efekty', t('menu.zvuk.efekty')), radekHlasitosti('hudba', t('menu.zvuk.hudba')), prepinac);
  return box;
}

// Ovládání: skupiny Pohyb, Ve hře a Menu pod sebou. Řádek = dřevěné klávesy vpravo zarovnané, vedle co dělají.
function vyplnOvladani(panel) {
  const mrizka = prvek('div', 'ovladani');
  // Připojený ovladač je nahoře (hráč na něm zrovna hraje), bez něj dole jako rada.
  const ovladac = skupina(t('menu.ovladani.skupiny.ovladac'), 'skupina-ovladac');
  const { pripojeno, rodina } = stavOvladace();
  if (pripojeno) {
    for (const [tlacitka, co] of OVLADANI_OVLADACE) {
      const radek = prvek('div', 'ovladani-radek');
      const kde = prvek('span', 'klavesy');
      kde.append(...tlacitka.map((tl) => znackaTlacitka(tl, rodina)));
      radek.append(kde, prvek('span', '', t(`menu.ovladani.ovladac.${co}`)));
      ovladac.append(radek);
    }
    mrizka.append(ovladac);
  } else ovladac.append(prvek('p', 'ovladac-zadny', t('menu.ovladani.ovladac.zadny')));
  for (const [nazev, radky] of OVLADANI) {
    const sekce = skupina(t(`menu.ovladani.skupiny.${nazev}`));
    for (const [klavesy, co] of radky) {
      const radek = prvek('div', 'ovladani-radek');
      const kde = prvek('span', 'klavesy');
      kde.append(...klavesy.map((k) => prvek('kbd', '', k.startsWith('@') ? t(`menu.ovladani.klavesy.${k.slice(1)}`) : k)));
      radek.append(kde, prvek('span', '', t(`menu.ovladani.radky.${co}`)));
      sekce.append(radek);
    }
    mrizka.append(sekce);
  }
  if (!pripojeno) mrizka.append(ovladac);
  panel.append(
    prvek('p', 'podtitul', t('menu.ovladani.podtitul')), mrizka,
    prvek('p', 'podtitul ovladani-pata', t('menu.ovladani.pata')),
  );
}

// Na plochu (aplikace.js): kde prohlížeč instalaci nabízí, tlačítko ji otevře, jinde text, kde ji hledat (Safari
// na iPhonu: Sdílet → Přidat na plochu). Když je hra uložená pro hraní bez internetu, napíše to.
// Texty jsou ve slovníku (menu.plocha.kde podle stavu aplikace).
function skupinaNaPlochu() {
  const sekce = skupina(t('menu.plocha.nadpis'), 'plocha');
  const text = prvek('p', 'plocha-text');
  const radek = prvek('div', 'radek-tlacitek nastaveni-radek plocha-radek');
  const tlacitko = prvek('button', 'menu-tlacitko', t('menu.plocha.pridat'));
  tlacitko.type = 'button';
  tlacitko.addEventListener('click', () => pridejNaPlochu());
  radek.append(tlacitko);
  const ukaz = () => {
    const { kde, offline } = stavAplikace();
    text.textContent = t(`menu.plocha.kde.${kde}`) + (offline ? t('menu.plocha.offline') : '');
    radek.hidden = kde !== 'nabidka';
  };
  const odhlas = priZmeneAplikace(() => (sekce.isConnected ? ukaz() : odhlas()));
  ukaz();
  sekce.append(text, radek);
  return sekce;
}

// Jazyk: za každý jazyk tlačítko s jeho jménem v něm samém (Čeština, English), ať ho najde i ten, kdo zvolenému
// jazyku nerozumí. Zvolený má rozsvícenou kontrolku. Klik jazyk hned přepne a uloží a menu se překreslí (vytvorMenu
// poslouchá priZmeneJazyka).
function skupinaJazyka() {
  const sekce = skupina(t('menu.nastaveni.jazyk'), 'jazyk');
  const radek = prvek('div', 'radek-tlacitek nastaveni-radek jazyk-radek');
  for (const j of JAZYKY) {
    const zvoleny = j === aktualniJazyk();
    const b = prvek('button', `menu-tlacitko prepinac${zvoleny ? '' : ' vypnuto'}`);
    b.type = 'button';
    b.lang = j;
    b.dataset.jazyk = j;
    b.setAttribute('aria-pressed', String(zvoleny));
    b.append(prvek('span', 'prepinac-stav', hodnota('jazyk.nazev', j)));
    b.addEventListener('click', () => {
      zvukHry('prepinac', 1);
      zvolJazyk(j);
    });
    radek.append(b);
  }
  sekce.append(radek);
  return sekce;
}

// Uloží a přepne jazyk (texty.js dá vědět všem, kdo poslouchají).
export function zvolJazyk(jazyk) {
  if (!JAZYKY.includes(jazyk)) return;
  nastaveni = { ...nastaveni, jazyk };
  ulozNastaveni(nastaveni);
  nastavJazyk(jazyk);
}

// Nastavení: jazyk, zvuk (hlasitost efektů a hudby, ztlumení N), čísla poškození se světly a Na plochu, každé ve
// své skupině. Všechno se hned uloží.
function vyplnNastaveni(panel) {
  const zvuk = skupina(t('menu.nastaveni.zvuk'));
  zvuk.append(ovladaniZvuku());
  const hra = skupina(t('menu.nastaveni.hra'));
  const radek = prvek('div', 'radek-tlacitek nastaveni-radek');
  radek.append(prepinacNastaveni('cislaPoskozeni', t('menu.nastaveni.cislaPoskozeni')), prepinacNastaveni('sbalenaVybava', t('menu.nastaveni.sbalenaVybava')));
  hra.append(radek, prepinacSvetel());
  panel.append(
    prvek('p', 'podtitul', t('menu.nastaveni.podtitul')),
    skupinaJazyka(), zvuk, hra, skupinaBarev(), skupinaNaPlochu(),
  );
}

// Barvy (režim pro barvoslepé, barvy.js): tlačítko za každý režim s kontrolkou (vypnuto, deuteranopie,
// protanopie, tritanopie), pod nimi co režim znamená a ukázka: rarity v barvách režimu (se značkou) a vzory
// nebezpečí, jak vypadají ve hře. Klik režim hned přepne a uloží, stránka dostane data-barvy (main.js).
const VZORY_UKAZKY = ['varovani', 'lava', 'bahno', 'jed', 'led'];

function skupinaBarev() {
  const sekce = skupina(t('menu.barvy.nadpis'), 'barvy');
  const radek = prvek('div', 'radek-tlacitek nastaveni-radek barvy-radek');
  const popis = prvek('p', 'barvy-text');
  const tlacitka = REZIMY_BAREV.map((r) => {
    const b = prvek('button', 'menu-tlacitko prepinac');
    b.type = 'button';
    b.dataset.barvy = r;
    b.append(prvek('span', 'prepinac-stav', t(`menu.barvy.rezimy.${r}`)));
    b.addEventListener('click', () => {
      nastaveni = { ...nastaveni, barvy: r };
      ulozNastaveni(nastaveni);
      zvukHry('prepinac', r === 'vyp' ? 0 : 1);
      nastavBarvy(r);
    });
    radek.append(b);
    return b;
  });
  const ukaz = () => {
    const zvoleny = rezimBarev();
    for (const b of tlacitka) {
      b.classList.toggle('vypnuto', b.dataset.barvy !== zvoleny);
      b.setAttribute('aria-pressed', String(b.dataset.barvy === zvoleny));
    }
    popis.textContent = t(`menu.barvy.popis.${zvoleny}`);
  };
  const rarity = prvek('div', 'barvy-ukazka');
  for (const id of Object.keys(RARITY_VYBAVY)) {
    const kus = prvek('span', `ukazka-rarity rarita-${id}`);
    kus.append(prvek('i', 'znak-rarity'), prvek('span', '', RARITY_VYBAVY[id].nazev));
    rarity.append(kus);
  }
  const vzory = prvek('div', 'barvy-vzory');
  for (const druh of VZORY_UKAZKY) {
    const v = prvek('span', 'ukazka-vzoru');
    v.dataset.vzor = druh;
    v.append(ukazkaVzoru(druh), prvek('small', '', t(`menu.barvy.vzory.${druh}`)));
    vzory.append(v);
  }
  // Vzory se kreslí v barvách režimu: po přepnutí znovu.
  const odhlas = priZmeneBarev(() => {
    if (!sekce.isConnected) return odhlas();
    ukaz();
    for (const v of vzory.children) v.firstChild.replaceWith(ukazkaVzoru(v.dataset.vzor));
  });
  ukaz();
  sekce.append(radek, popis, rarity, vzory);
  return sekce;
}

// Profil: každý profil má svoje duše, vylepšení, rekordy, sbírku a mapy (ulozeni.js), nastavení je společné.
// Karta profilu je tlačítko: klik (nebo Enter) na ni profil zvolí. Tlačítka pod kartami pracují se zvoleným
// profilem. Nový profil, přejmenování, export a import se otevřou ve stejném panelu ve skupině s pixelovým
// nadpisem, Esc nebo Zpět vrátí seznam. Smazat a přepsat chtějí dva stisky, první se jen zeptá (u smazání hlášení
// napíše, co všechno zmizí). Nic se neposílá na server (prenos.js).
// Texty chyb jsou ve slovníku (menu.profil.chyby, klíč = chyba z ulozeni.js a prenos.js).
const textChyby = (chyba) => t(`menu.profil.chyby.${chyba}`, { max: MAX_PROFILU, pripona: PRIPONA_SOUBORU });

// Panel záložky Profil, jestli je v něm otevřené podokno a z kterého tlačítka (po Zpět se na něj vrátí výběr).
let panelProfilu = null;
let podokno = null;

// Po přepnutí, smazání nebo importu profilu se načte jeho postava a mapa.
function obnovProfil() {
  trida = nactiTridu();
  mapa = nactiMapu();
}

function tlacitko(text, trida = '') {
  const b = prvek('button', `menu-tlacitko ${trida}`.trim(), text);
  b.type = 'button';
  return b;
}

function zatres(cil) {
  cil.classList.remove('zatrast');
  void cil.offsetWidth;
  cil.classList.add('zatrast');
}

function odmitni(cil) {
  odemkniZvuk();
  zvukOdmitnuti();
  zatres(cil);
}

function hlaseniProfilu(text = '', chyba = false) {
  const p = prvek('p', 'profil-hlaseni');
  p.setAttribute('role', 'status');
  ukazHlaseni(p, text, chyba);
  return p;
}

// Hlášení pod kartami a v podoknech: zelená kontrolka = hotovo, rudá = chyba, mosazná = varování (smazání).
function ukazHlaseni(p, text, chyba = false) {
  p.textContent = text;
  p.classList.toggle('chyba', chyba === true);
  p.classList.toggle('varovani', chyba === 'varovani');
}

function radekTlacitek(...tlacitka) {
  const radek = prvek('div', 'radek-tlacitek profil-radek');
  radek.append(...tlacitka);
  return radek;
}

// Do textového pole se píše, takže výběr šipkami z tlačítek zmizí (klávesy patří poli, viz main.js).
function zamerPole(pole) {
  for (const b of document.querySelectorAll('.vybrano')) b.classList.remove('vybrano');
  pole.focus();
}

// Obsah karty profilu (i náhledu importu): postava profilu ve výklenku jako v Postavách, jméno, duše (s ikonou)
// a postava, mapy, sbírka a nejdelší přežití.
function obsahKarty(karta, prehled, jmeno, stitek) {
  const text = prvek('span', 'trida-text');
  const duse = prvek('small', 'profil-duse');
  duse.append(obrazekSpritu('duse', 2), prvek('span', '', t('menu.profil.duseATrida', { n: prehled.duse, trida: TRIDY[prehled.trida].nazev })));
  const rekord = prvek('small', 'profil-rekord', prehled.rekord ? t('menu.profil.nejdelsi') : t('menu.mapy.bezRekordu'));
  if (prehled.rekord) rekord.append(prvek('em', '', formatCas(prehled.rekord)));
  text.append(
    prvek('b', 'profil-jmeno', jmeno),
    duse,
    prvek('small', '', t('menu.profil.postup', { mapy: prehled.mapy, map: PORADI_MAP.length, sbirka: prehled.sbirka, kusu: VSECHNY_KUSY.length })),
    rekord,
  );
  karta.append(portret(prehled.trida, 4), text, prvek('span', 'trida-stitek', stitek));
}

function nahledDat(data) {
  const nahled = prvek('div', 'trida profil nahled zvolena');
  const prehled = prehledDat(data);
  obsahKarty(nahled, prehled, prehled.jmeno, t('menu.profil.vKodu'));
  return nahled;
}

function vyplnProfil(panel, zprava = '', chyba = false) {
  panelProfilu = panel;
  podokno = null;
  panel.replaceChildren();
  const profily = seznamProfilu();
  const zvoleny = profily.find((p) => p.aktivni) ?? profily[0];
  const mrizka = prvek('div', 'mrizka-profilu');
  for (const p of profily) {
    const karta = prvek('button', 'trida profil');
    karta.type = 'button';
    karta.dataset.profil = String(p.slot);
    obsahKarty(karta, prehledProfilu(p.slot), p.jmeno, t('menu.profil.hrajes'));
    karta.classList.toggle('zvolena', p.aktivni);
    karta.setAttribute('aria-pressed', String(p.aktivni));
    karta.addEventListener('click', () => {
      if (p.aktivni) return;
      if (!prepniProfil(p.slot)) {
        vyplnProfil(panel, textChyby('neni'), true);
        vyberTlacitko(panel.querySelector('.zvolena'));
        return;
      }
      obnovProfil();
      zvukHry('vyber');
      vyplnProfil(panel, t('menu.profil.prepnuto', { jmeno: p.jmeno }));
      vyberTlacitko(panel.querySelector(`[data-profil="${p.slot}"]`));
    });
    mrizka.append(karta);
  }
  const hlaseni = hlaseniProfilu(zprava, chyba);
  const plno = profily.length >= MAX_PROFILU;
  const novy = tlacitko(plno ? t('menu.profil.plno', { n: MAX_PROFILU }) : t('menu.profil.novy'));
  novy.disabled = plno;
  novy.addEventListener('click', () => podoknoJmena(panel, null));
  const prejmenovat = tlacitko(t('menu.profil.prejmenovat'));
  prejmenovat.addEventListener('click', () => podoknoJmena(panel, zvoleny));
  const smazat = tlacitko(t('menu.profil.smazat'));
  smazat.disabled = profily.length < 2;
  if (smazat.disabled) smazat.title = t('menu.profil.posledni');
  smazat.addEventListener('click', () => {
    if (!smazat.classList.contains('potvrdit')) {
      smazat.classList.add('potvrdit');
      smazat.textContent = t('menu.profil.opravduSmazat', { jmeno: zvoleny.jmeno });
      ukazHlaseni(hlaseni, t('menu.profil.varovaniSmazani', { jmeno: zvoleny.jmeno }), 'varovani');
      return;
    }
    if (!smazProfil(zvoleny.slot)) {
      vyplnProfil(panel, t('menu.profil.nejdeSmazat'), true);
    } else {
      obnovProfil();
      vyplnProfil(panel, t('menu.profil.smazano', { jmeno: zvoleny.jmeno, aktivni: aktivniProfil().jmeno }));
    }
    vyberTlacitko(panel.querySelector('.zvolena'));
  });
  const exportovat = tlacitko(t('menu.profil.exportovat'));
  exportovat.addEventListener('click', () => podoknoExportu(panel));
  const importovat = tlacitko(t('menu.profil.importovat'));
  importovat.addEventListener('click', () => podoknoImportu(panel));
  const akce = prvek('div', 'profil-akce profil-akce-seznam');
  for (const [id, b] of Object.entries({ novy, prejmenovat, smazat, exportovat, importovat })) {
    b.dataset.akce = id;
    akce.append(b);
  }
  panel.append(
    prvek('p', 'podtitul', t('menu.profil.podtitul')),
    mrizka,
    hlaseni,
    akce,
    prvek('p', 'podtitul profil-pata', t('menu.profil.pata', { pripona: PRIPONA_SOUBORU })),
  );
}

function otevriPodokno(panel, odkud) {
  podokno = odkud;
  panel.replaceChildren();
}

// Esc nebo Zpět v podokně: zpátky na seznam profilů, výběr na tlačítku, které podokno otevřelo.
function zpetZProfilu() {
  if (!podokno || !panelProfilu) return false;
  const odkud = podokno;
  vyplnProfil(panelProfilu);
  vyberTlacitko(panelProfilu.querySelector(`[data-akce="${odkud}"]:not(:disabled)`) ?? panelProfilu.querySelector('.zvolena'));
  return true;
}

// V textovém poli: Esc = zpět (klávesy z pole hra ani menu nedostanou).
function escZpet(pole) {
  pole.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      zvukHry('zpet');
      zpetZProfilu();
    }
  });
}

// Nový profil (profil = null) nebo přejmenování. Enter v poli potvrdí, i na mobilní klávesnici.
function podoknoJmena(panel, profil) {
  otevriPodokno(panel, profil ? 'prejmenovat' : 'novy');
  const formular = prvek('form', 'profil-formular');
  formular.noValidate = true;
  const pole = prvek('input', 'profil-pole');
  Object.assign(pole, {
    type: 'text', maxLength: MAX_JMENA, value: profil?.jmeno ?? '', placeholder: t('menu.profil.jmeno'), autocomplete: 'off', spellcheck: false,
  });
  pole.setAttribute('aria-label', t('menu.profil.jmeno'));
  pole.setAttribute('enterkeyhint', 'done');
  const hlaseni = hlaseniProfilu();
  const potvrdit = prvek('button', 'menu-tlacitko hlavni', profil ? t('menu.profil.ulozitJmeno') : t('menu.profil.zalozit'));
  potvrdit.type = 'submit';
  formular.addEventListener('submit', (e) => {
    e.preventDefault();
    const vysledek = profil ? prejmenujProfil(profil.slot, pole.value) : vytvorProfil(pole.value);
    if (vysledek.chyba) {
      ukazHlaseni(hlaseni, textChyby(vysledek.chyba), true);
      odmitni(pole);
      zamerPole(pole);
      return;
    }
    if (!profil) {
      prepniProfil(vysledek.slot);
      obnovProfil();
    }
    vyplnProfil(panel, t(profil ? 'menu.profil.prejmenovano' : 'menu.profil.zalozeno', { jmeno: vysledek.jmeno }));
    vyberTlacitko(panel.querySelector('.zvolena'));
  });
  escZpet(pole);
  pole.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      vyberTlacitko(potvrdit);
    }
  });
  formular.append(pole, hlaseni, radekTlacitek(potvrdit));
  const sekce = skupina(profil ? t('menu.profil.prejmenovat') : t('menu.profil.novy'), 'profil-sekce');
  sekce.append(formular);
  panel.append(
    prvek('p', 'podtitul', profil
      ? t('menu.profil.noveJmeno', { jmeno: profil.jmeno, max: MAX_JMENA })
      : t('menu.profil.novyOdNuly', { max: MAX_JMENA })),
    sekce,
  );
  // Na ovladači se psát nedá: nový profil dostane volné jméno (Hráč 2…) a výběr je na Založit. Pole jde vybrat
  // taky (kde má systém klávesnici na obrazovce, A ho otevře).
  if (stavOvladace().aktivni) {
    if (!profil) pole.value = volneJmeno('');
    vyberTlacitko(potvrdit);
    return;
  }
  zamerPole(pole);
  pole.select();
}

async function zkopiruj(text, pole) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      pole.focus();
      pole.select();
      return document.execCommand('copy');
    } catch {
      return false;
    }
  }
}

function stahniSoubor(nazev, text) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
    const odkaz = prvek('a');
    odkaz.href = url;
    odkaz.download = nazev;
    odkaz.hidden = true;
    document.body.append(odkaz);
    odkaz.click();
    odkaz.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return true;
  } catch {
    return false;
  }
}

// Export zvoleného profilu: kód v poli (klepnutí ho celý označí), Kopírovat a Stáhnout soubor.
function podoknoExportu(panel) {
  otevriPodokno(panel, 'exportovat');
  const data = dataProfilu();
  const kod = kodProfilu(data);
  const pole = prvek('textarea', 'profil-kod');
  Object.assign(pole, { readOnly: true, rows: 5, value: kod, spellcheck: false });
  pole.setAttribute('aria-label', t('menu.profil.kod'));
  pole.addEventListener('focus', () => pole.select());
  escZpet(pole);
  const hlaseni = hlaseniProfilu();
  const kopirovat = tlacitko(t('menu.profil.kopirovat'), 'hlavni');
  kopirovat.dataset.export = 'kopirovat';
  kopirovat.addEventListener('click', async () => {
    const povedlo = await zkopiruj(kod, pole);
    ukazHlaseni(hlaseni, povedlo ? t('menu.profil.zkopirovano') : t('menu.profil.nejdeZkopirovat'), !povedlo);
    vyberTlacitko(kopirovat);
  });
  const soubor = nazevSouboru(data.jmeno);
  const stahnout = tlacitko(t('menu.profil.stahnout', { pripona: PRIPONA_SOUBORU }));
  stahnout.dataset.export = 'stahnout';
  stahnout.addEventListener('click', () => {
    const povedlo = stahniSoubor(soubor, souborProfilu(data));
    ukazHlaseni(hlaseni, povedlo ? t('menu.profil.stahujeSe', { soubor }) : t('menu.profil.nejdeStahnout'), !povedlo);
  });
  const sekce = skupina(t('menu.profil.export'), 'profil-sekce');
  sekce.append(nahledDat(data), pole, hlaseni, radekTlacitek(kopirovat, stahnout));
  panel.append(
    prvek('p', 'podtitul', t('menu.profil.exportPodtitul')),
    sekce,
  );
  // Pole je vysoké přesně na celý kód (nejvýš 240 px, pak se v něm posouvá).
  pole.style.height = `${Math.min(240, pole.scrollHeight + 6)}px`;
  vyberTlacitko(kopirovat);
}

// Import: kód vložený do pole nebo soubor .rugee. Nejdřív se ukáže, co v kódu je, a pak se vybere, kam ho nahrát:
// jako nový profil, nebo přes existující (dva stisky).
function podoknoImportu(panel) {
  otevriPodokno(panel, 'importovat');
  const pole = prvek('textarea', 'profil-kod');
  Object.assign(pole, { rows: 4, placeholder: t('menu.profil.vlozKod'), spellcheck: false });
  for (const [nazev, hodnota] of [['aria-label', t('menu.profil.kod')], ['autocomplete', 'off'], ['autocapitalize', 'off'], ['autocorrect', 'off']]) {
    pole.setAttribute(nazev, hodnota);
  }
  const hlaseni = hlaseniProfilu();
  const cile = prvek('div', 'profil-import');
  const precti = (text) => {
    const { data, chyba } = prectiKod(text);
    cile.replaceChildren();
    if (chyba) {
      ukazHlaseni(hlaseni, textChyby(chyba), true);
      odmitni(pole);
      return;
    }
    ukazHlaseni(hlaseni, t('menu.profil.kodOk'));
    ukazCileImportu(panel, cile, data);
  };
  const nacist = tlacitko(t('menu.profil.nacist'), 'hlavni');
  nacist.dataset.import = 'nacist';
  nacist.addEventListener('click', () => precti(pole.value));
  const vstup = prvek('input');
  vstup.type = 'file';
  vstup.hidden = true;
  const vybrat = tlacitko(t('menu.profil.vybratSoubor', { pripona: PRIPONA_SOUBORU }));
  vybrat.dataset.import = 'soubor';
  vybrat.addEventListener('click', () => vstup.click());
  vstup.addEventListener('change', async () => {
    const soubor = vstup.files?.[0];
    vstup.value = '';
    if (!soubor) return;
    try {
      if (soubor.size > MAX_DELKA_KODU * 4) throw new Error('soubor je moc velký');
      const text = await soubor.text();
      pole.value = text.trim();
      precti(text);
    } catch {
      cile.replaceChildren();
      ukazHlaseni(hlaseni, textChyby('soubor'), true);
    }
  });
  escZpet(pole);
  pole.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      precti(pole.value);
    }
  });
  const sekce = skupina(t('menu.profil.import'), 'profil-sekce');
  sekce.append(pole, hlaseni, radekTlacitek(nacist, vybrat), vstup, cile);
  panel.append(
    prvek('p', 'podtitul', t('menu.profil.importPodtitul', { pripona: PRIPONA_SOUBORU })),
    sekce,
  );
  // S myší se rovnou dá vložit (Ctrl+V), na dotykovém displeji by vyskočila klávesnice přes tlačítko souboru.
  if (globalThis.matchMedia?.('(pointer: fine)').matches && !stavOvladace().aktivni) zamerPole(pole);
  else vyberTlacitko(nacist);
}

function ukazCileImportu(panel, cile, data) {
  const profily = seznamProfilu();
  const plno = profily.length >= MAX_PROFILU;
  const tlacitka = prvek('div', 'profil-akce');
  const novy = tlacitko(plno ? t('menu.profil.plno', { n: MAX_PROFILU }) : t('menu.profil.jakoNovy'), 'hlavni');
  novy.disabled = plno;
  novy.dataset.cil = 'novy';
  novy.addEventListener('click', () => dokonciImport(panel, data, null));
  tlacitka.append(novy);
  for (const p of profily) {
    const prepsat = tlacitko(t('menu.profil.prepsat', { jmeno: p.jmeno }));
    prepsat.dataset.cil = String(p.slot);
    prepsat.addEventListener('click', () => {
      if (!prepsat.classList.contains('potvrdit')) {
        prepsat.classList.add('potvrdit');
        prepsat.textContent = t('menu.profil.opravduPrepsat', { jmeno: p.jmeno });
        return;
      }
      dokonciImport(panel, data, p.slot);
    });
    tlacitka.append(prepsat);
  }
  cile.append(nahledDat(data), tlacitka);
  vyberTlacitko(tlacitka.querySelector('button:not(:disabled)'), true);
}

function dokonciImport(panel, data, slot) {
  const vysledek = importujProfil(data, slot);
  if (vysledek.chyba) {
    vyplnProfil(panel, textChyby(vysledek.chyba), true);
  } else {
    prepniProfil(vysledek.slot);
    obnovProfil();
    vyplnProfil(panel, t('menu.profil.nahrano', { jmeno: vysledek.jmeno }));
  }
  vyberTlacitko(panel.querySelector('.zvolena'));
}

// Jména záložek jsou ve slovníku (zalozky.<id>.nazev).
export const ZALOZKY = {
  postavy: { vypln: vyplnPostavy },
  mapy: { vypln: vyplnMapy },
  // Strom vylepšení (src/strom.js): širší okno a vlastní šipky (skáčou mezi uzly, klavesa vrací true, když ji vzal),
  // při otevření zazní zvuk stromu (zalozka se stupněm 1).
  vylepseni: { vypln: vyplnStrom, klavesa: klavesaStromu, siroka: true, zvuk: 1 },
  // Pety z vajec (src/lihen.js): líheň s vejci a sbírka petů, klik vybere peta do hry.
  pety: { vypln: vyplnPety },
  sbirka: { vypln: vyplnSbirku },
  rekordy: { vypln: vyplnRekordy },
  ovladani: { vypln: vyplnOvladani },
  nastaveni: { vypln: vyplnNastaveni },
  // zpet: Esc nebo Zpět v podokně záložky vrátí její hlavní obsah (vrací true), jinak se záložka zavře.
  profil: { vypln: (panel) => vyplnProfil(panel), zpet: zpetZProfilu },
};
pripojTexty(ZALOZKY, 'zalozky');

// Logo se zvětšuje jen celými násobky, aby pixely zůstaly ostré. Na nízké obrazovce (telefon na šířku, malý
// notebook) je menší, ať se pod něj vejde deska s tlačítky.
function upravLogo(platno) {
  const podleSirky = Math.floor(Math.min(560, innerWidth - 32) / platno.width);
  const podleVysky = Math.floor((innerHeight * 0.16) / platno.height);
  const meritko = Math.max(3, Math.min(9, podleSirky, podleVysky));
  platno.style.width = `${platno.width * meritko}px`;
  platno.style.height = `${platno.height * meritko}px`;
}

export function vyberTlacitko(tlacitko, posunout = false) {
  if (!tlacitko) return;
  for (const b of document.querySelectorAll('.vybrano')) b.classList.remove('vybrano');
  tlacitko.classList.add('vybrano');
  tlacitko.focus({ preventScroll: !posunout });
}

// Výběr přesunutý hráčem (najetí myší, šipky, páčka): vybere tlačítko a tiše ťukne, jen když se výběr opravdu
// pohnul. Výběr, který udělá samo okno (otevření, překreslení), zůstává potichu (vyberTlacitko). Prst výběr taky
// přesune, ale bez ťuknutí (zvuk = false), hned po něm přijde klik.
// Najetí myší ťukne, jen když se myš právě pohnula (najetiMysi): Chrome po změně stránky (otevřená záložka, zavřené
// okno) pošle najetí i stojící myši, pod kterou se objevilo jiné tlačítko, a to by ťuklo hned po zvuku záložky.
let pohybMysi = -Infinity;
export const najetiMysi = (e) => e.pointerType === 'mouse' && performance.now() - pohybMysi < 150;

export function najedi(tlacitko, posunout = false, zvuk = true) {
  if (!tlacitko) return;
  const jine = !tlacitko.classList.contains('vybrano');
  vyberTlacitko(tlacitko, posunout);
  if (zvuk && jine) zvukHry('najeti');
}

// Zvuk kliku pro všechna tlačítka (menu i okna ve hře): klik nebo Enter na tlačítko nejdřív odemkne zvuk (klik je
// pro prohlížeč interakce) a když si tlačítko během kliku neřeklo o vlastní zvuk (nákup, zpět, přepínač, výběr…),
// zazní obyčejný klik. Kolik žádostí o zvuk bylo, se zapíše před klikem (capture), zkontroluje se až po všech
// obsluhách (bubble) a ještě o kolo později (setTimeout), ať se počítá i odeslaný formulář (Založit profil)
// a první ťuknutí vejce. Zakázané tlačítko klik nedostane a obsluha, která klik nechce (puštěný tah stromu), zavolá
// e.preventDefault(). Volá se jednou z main.js.
export function nastavZvukyTlacitek() {
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) pohybMysi = performance.now();
  }, { capture: true, passive: true });
  let klik = null;
  addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('button') : null;
    if (!b || b.disabled) return;
    klik = { udalost: e, pred: zadostiOken() };
    odemkniZvuk();
  }, true);
  addEventListener('click', (e) => {
    if (klik?.udalost !== e || e.defaultPrevented) return;
    const { pred } = klik;
    klik = null;
    setTimeout(() => {
      if (zadostiOken() === pred) zvukHry('klik');
    }, 0);
  });
}

const DALSI = ['arrowdown', 'arrowright', 's', 'd'];
const PREDCHOZI = ['arrowup', 'arrowleft', 'w', 'a'];

// Šipky (i WASD) posouvají výběr mezi viditelnými tlačítky v kontejneru, Enter nebo mezerník ho stiskne.
// Když je tlačítko zaměřené, stiskne ho prohlížeč sám, takže se nic nespustí dvakrát. Ovladač (e.zOvladace,
// main.js) posílá umělé klávesy: Enter tlačítko stiskne vždy (prohlížeč u nich nic nedělá) a výběr chodí i po
// polích pro text (jméno profilu, kód), kde má systém klávesnici na obrazovce.
const VYBER_OVLADACEM = 'button, input.profil-pole, textarea.profil-kod:not([readonly])';

export function ovladejTlacitka(kontejner, e) {
  const k = e.key.toLowerCase();
  const tlacitka = [...kontejner.querySelectorAll(e.zOvladace ? VYBER_OVLADACEM : 'button')].filter((b) => !b.disabled && b.getClientRects().length);
  if (!tlacitka.length) return false;
  const zamerene = tlacitka.indexOf(document.activeElement);
  const i = zamerene >= 0 ? zamerene : tlacitka.findIndex((b) => b.classList.contains('vybrano'));
  const smer = DALSI.includes(k) ? 1 : PREDCHOZI.includes(k) ? -1 : 0;
  if (smer) {
    e.preventDefault();
    if (e.repeat) return true;
    const dalsi = i < 0 ? (smer > 0 ? 0 : tlacitka.length - 1) : (i + smer + tlacitka.length) % tlacitka.length;
    najedi(tlacitka[dalsi], true);
    return true;
  }
  if (k === 'enter' || k === ' ') {
    // Držený Enter by jinak klikal pořád dokola (záložka by se otevírala a zavírala).
    if (e.repeat) {
      e.preventDefault();
      return true;
    }
    if (zamerene >= 0 && !e.zOvladace) return true;
    e.preventDefault();
    const cil = tlacitka[i] ?? tlacitka[0];
    if (cil.matches('input, textarea')) cil.focus();
    else cil.click();
    return true;
  }
  return false;
}

const MIN_VYSKA_PANELU = 160;

export function vytvorMenu({ hrat }) {
  const koren = document.getElementById('menu');
  const volby = document.getElementById('menu-volby');
  const zalozka = document.getElementById('menu-zalozka');
  const logo = document.getElementById('logo');
  let otevrena = null;

  nakresliText(logo, 'RuGee', STYL_LOGA);
  upravLogo(logo);
  addEventListener('resize', () => upravLogo(logo));

  // nazev je getter, ať po přepnutí jazyka stačí tlačítkům přepsat text (prelozVolby)
  const polozky = [
    { id: 'hrat', get nazev() { return t('menu.hrat'); }, hlavni: true, akce: hrat },
    ...Object.keys(ZALOZKY).map((id) => ({ id, get nazev() { return ZALOZKY[id].nazev; }, akce: () => otevriSeZvukem(id) })),
  ];
  // Cedulka pod Hrát: zvolený profil a s čím se půjde hrát (postava, mapa, duše), každé s pixelovou ikonou.
  const radekPostavy = prvek('div', 'menu-postava ram-tenky');
  const udaj = (ikona, text, trida = '') => {
    const u = prvek('span', `menu-udaj ${trida}`.trim());
    u.append(ikona, prvek('span', '', text));
    return u;
  };
  const ukazPostavu = () => {
    const { duse } = nactiDuse();
    const profil = prvek('span', 'menu-profil', t('menu.profilCedulka'));
    profil.append(prvek('b', '', aktivniProfil().jmeno));
    const udaje = prvek('span', 'menu-udaje');
    const naMape = udaj(ikonaMapy(mapa), MAPY[mapa].nazev, 'menu-mapa');
    naMape.style.setProperty('--mapa', MAPY[mapa].barva);
    udaje.append(
      udaj(obrazekSpritu(trida, 3), TRIDY[trida].nazev, 'menu-trida'),
      naMape,
      udaj(obrazekSpritu('duse', 3), t('menu.duse', { n: duse }), 'menu-duse'),
    );
    // Pet, který jde do hry (jen když nějaký je).
    const pet = petDoHry(nactiPety());
    if (pet) udaje.append(udaj(obrazekSpritu(`pet_${pet.druh}`, 3), PETY[pet.druh].nazev, 'menu-pet'));
    radekPostavy.replaceChildren(profil, udaje);
  };
  ukazPostavu();
  const tlacitkoMenu = (p) => {
    const b = prvek('button', p.hlavni ? 'menu-tlacitko hlavni' : 'menu-tlacitko', p.nazev);
    b.type = 'button';
    b.dataset.id = p.id;
    // Tlačítko schovaného menu (zaměřené z dřívějška) nesmí spustit nic uprostřed hry.
    b.addEventListener('click', () => { if (!koren.hidden) p.akce(); });
    return b;
  };
  // Záložky jsou ve dvou sloupcích po sobě (šipky jdou dolů prvním sloupcem a pak druhým, pořadí se nemění).
  const mrizka = prvek('div', 'menu-mrizka');
  mrizka.style.setProperty('--radku', String(Math.ceil((polozky.length - 1) / 2)));
  mrizka.append(...polozky.slice(1).map(tlacitkoMenu));
  // Přidat na plochu pod záložkami: jen když to jde. Kde prohlížeč nabízí instalaci, otevře ji, na iPhonu otevře
  // Nastavení s návodem pro Safari. Z plochy a v prohlížeči bez instalace se neukáže.
  const plocha = {
    id: 'plocha',
    get nazev() { return t('menu.plocha.pridat'); },
    akce() {
      if (stavAplikace().kde === 'nabidka') return pridejNaPlochu();
      otevriSeZvukem('nastaveni');
      zalozka.querySelector('.skupina.plocha')?.scrollIntoView({ block: 'center' });
    },
  };
  const naPlochu = tlacitkoMenu(plocha);
  naPlochu.classList.add('menu-plocha');
  const ukazNaPlochu = () => {
    naPlochu.hidden = !['nabidka', 'ios'].includes(stavAplikace().kde);
    if (naPlochu.hidden && naPlochu.classList.contains('vybrano')) vyberTlacitko(volby.querySelector('button'));
  };
  priZmeneAplikace(ukazNaPlochu);
  ukazNaPlochu();
  volby.replaceChildren(tlacitkoMenu(polozky[0]), radekPostavy, mrizka, naPlochu);
  document.getElementById('menu-zpet').addEventListener('click', () => zpet());
  // Přepnutý jazyk (Nastavení): statické texty stránky, tlačítka menu, cedulka a otevřená záložka se hned přepíšou,
  // výběr zůstane na tlačítku jazyka.
  const podleId = new Map([...polozky, plocha].map((p) => [p.id, p]));
  priZmeneJazyka((jazyk) => {
    prelozStranku();
    for (const b of volby.querySelectorAll('button[data-id]')) b.textContent = podleId.get(b.dataset.id)?.nazev ?? b.textContent;
    ukazPostavu();
    if (!otevrena) return;
    otevri(otevrena);
    vyberTlacitko(zalozka.querySelector(`[data-jazyk="${jazyk}"]`) ?? zalozka.querySelector('button'));
  });
  // Připojený nebo odpojený ovladač (jiný druh): otevřené Ovládání se překreslí se značkami tlačítek.
  priZmeneOvladace((zmena) => {
    if (otevrena === 'ovladani' && ('rodina' in zmena || 'pripojeno' in zmena)) otevri('ovladani');
  });
  // Najetí myší vybere tlačítko, jen ne když se píše do pole (jméno profilu, kód), to by mu vzalo klávesnici,
  // a ne když se hraje na ovladači (mysVybira).
  koren.addEventListener('pointerover', (e) => {
    const b = e.target.closest('button');
    if (b && mysVybira() && !b.disabled && !document.activeElement?.matches?.('input, textarea')) najedi(b, false, najetiMysi(e));
  });

  function otevri(id) {
    const z = ZALOZKY[id];
    otevrena = id;
    pixelovyNadpis(document.getElementById('menu-nadpis'), z.nazev, { max: innerWidth > 600 ? 4 : 3 });
    const panel = document.getElementById('menu-panel');
    panel.replaceChildren();
    zalozka.classList.toggle('siroka', Boolean(z.siroka));
    z.vypln(panel);
    volby.hidden = true;
    zalozka.hidden = false;
    prizpusobNadpisy(zalozka);
    vejdiSePanel();
    vyberTlacitko(zalozka.querySelector('.zvolena') ?? zalozka.querySelector('button'));
  }

  // Záložka vyšší než obrazovka se posouvá uvnitř rámečku, ne celá stránka (Daliik 6. 11., Rekordy): panel dostane
  // nejvýš tolik výšky, kolik v menu zbude, a zbytek se posouvá v něm. Strom má vlastní výpočet (strom.js).
  // Přepočítá se po otevření, při změně velikosti okna a když se obsah panelu změní (podokna, filtry).
  const panelZalozky = document.getElementById('menu-panel');
  function vejdiSePanel() {
    panelZalozky.style.maxHeight = '';
    panelZalozky.classList.remove('posuvny');
    if (zalozka.hidden || koren.hidden || panelZalozky.querySelector('.strom-okno')) return;
    const prebytek = koren.scrollHeight - koren.clientHeight;
    if (prebytek <= 0) return;
    panelZalozky.style.maxHeight = `${Math.max(MIN_VYSKA_PANELU, Math.floor(panelZalozky.getBoundingClientRect().height - prebytek))}px`;
    panelZalozky.classList.add('posuvny');
  }
  addEventListener('resize', vejdiSePanel);
  new MutationObserver(() => setTimeout(vejdiSePanel, 0)).observe(panelZalozky, { childList: true, subtree: true });

  // Záložku otevřel hráč (tlačítko menu): zvuk záložky (strom svůj). Překreslení po změně jazyka je potichu.
  function otevriSeZvukem(id) {
    zvukHry('zalozka', ZALOZKY[id].zvuk ?? 0);
    otevri(id);
  }

  // Zpět (tlačítko, Esc, Backspace, B na ovladači): z podokna Profilu i ze záložky se zvukem zpět.
  function zpet() {
    if (!otevrena) return;
    zvukHry('zpet');
    if (!ZALOZKY[otevrena]?.zpet?.()) zavri();
  }

  function zavri() {
    const id = otevrena;
    otevrena = null;
    zalozka.hidden = true;
    ukazPostavu();
    volby.hidden = false;
    vyberTlacitko(volby.querySelector(`[data-id="${id}"]`) ?? volby.querySelector('button'));
  }

  return {
    otevri,
    ukaz() {
      koren.hidden = false;
      upravLogo(logo);
      ukazPostavu();
      if (otevrena) zavri();
      else vyberTlacitko(volby.querySelector('button'));
    },
    skryj() {
      koren.hidden = true;
    },
    klavesa(e) {
      const k = e.key.toLowerCase();
      if (otevrena && (k === 'escape' || k === 'backspace')) {
        e.preventDefault();
        zpet();
        return;
      }
      if (otevrena && ZALOZKY[otevrena].klavesa?.(e)) return;
      ovladejTlacitka(koren, e);
    },
    // Ovladač v menu (main.js): směry a A jako šipky a Enter, B zpět ze záložky (podokna Profilu), Start v hlavním
    // menu Hrát.
    ovladac(akce) {
      if (koren.hidden) return;
      if (akce === 'b') {
        if (otevrena) zpet();
        return;
      }
      if (akce === 'start') {
        if (!otevrena) hrat();
        return;
      }
      const klavesa = { nahoru: 'ArrowUp', dolu: 'ArrowDown', vlevo: 'ArrowLeft', vpravo: 'ArrowRight', a: 'Enter' }[akce];
      if (!klavesa) return;
      const umela = { key: klavesa, repeat: false, zOvladace: true, preventDefault() {} };
      if (otevrena && ZALOZKY[otevrena].klavesa?.(umela)) return;
      ovladejTlacitka(koren, umela);
    },
  };
}
