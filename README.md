<!-- README drž krátké (do 40 řádků). Podrobnosti o nových věcech patří do docs/PODROBNOSTI.md. -->
<h1 align="center"><a href="https://kojdad-alt.github.io/RuGee/"><img src="docs/ukazky/logo.png" alt="RuGee" width="380"></a></h1>

<p align="center"><b>Survivors hra v prohlížeči.</b> Ty se jen hýbeš, zbraně střílí samy a hordy nepřátel nekončí. Vydržíš co nejdéle?<br>Jde i na mobilu nebo s ovladačem, přidáš si ji na plochu a hraje se i bez internetu.</p>

<h3 align="center"><a href="https://kojdad-alt.github.io/RuGee/">▶ Hrát zdarma v prohlížeči</a></h3>

<p align="center"><a href="https://kojdad-alt.github.io/RuGee/"><img src="docs/ukazky/hra.gif" alt="Ukázka ze hry: hrdina s dráčkem uprostřed hordy na Louce, zbraně střílí samy"></a></p>
<p align="center"><img src="docs/ukazky/strom.png" alt="Strom vylepšení" width="32%"> <img src="docs/ukazky/pety.png" alt="Líheň s pety" width="32%"> <img src="docs/ukazky/sopka.png" alt="Boj na Sopce s jejími tvory" width="32%"></p>

## Co tě čeká

- **19 zbraní**, od Jiskry a Lucerny po Sudový granát, Hůl, Runový kruh, Meteor a Alchymistickou lahvičku. Úrovně nemají strop. Na 5. úrovni se zbraň u svatyně spojí se svou pasivou a bolí o 40 % víc.
- **12 map a každá má vlastní tvory**: na Louce včely a strašáci, v Jeskyni permoníci, na jezeře sněhuláci, na Sopce salamandři a čertíci, v Bažině vodníci, na Hřbitově ghúlové a hrobníci, v Sadu vosy a zahradník, ve Mlýně vrabci a mlynář, na Hradě stráž a lučištník, v Dole svíčkové můry a horníci, v Přístavu rackové a námořníci, v Poušti štíři a bandité.
- **Bossové každé 3 minuty.** Dupou, hází kameny, dělají výpady a vyvolávají pomocníky. Po nich zůstane truhla s výbavou.
- **Hrozba** roste každou minutu, od 5. minuty chodí elity a kdo stojí na místě, toho nepřátelé obklíčí.
- **Strom vylepšení** se 72 uzly: za duše si koupíš trvalou sílu, klíčové uzly a lektvary ě š č ř ž. Každá postava má vlastní schopnosti Z X C.
- **Pety z vajec**: 16 mazlíčků od sovičky po dráčka, který plive oheň. Jeden jde s tebou do hry.
- **9 postav** (Lovec, Havíř, Světlonoš, Pekař, Čaroděj, Alchymista, Hvězdář, Runář, Bouřlivák), **zlaťáky** na kupce a zamčené truhly.
- **Zvuky a hudba** ze syntezátoru, **až 5 profilů** s přenosem kódem nebo souborem.
- **Česky, anglicky, rusky i ukrajinsky** (English, Русский, Українська) a s **režimem pro barvoslepé**, obojí přepneš v Nastavení.

## Ovládání

| | |
|---|---|
| Pohyb | WASD, šipky nebo páčka ovladače, na mobilu tah prstem |
| Výběr karty | 1–3 nebo klik, R přehodí nabídku |
| Pauza | P nebo Esc |

## Pro vývojáře

Čisté HTML, CSS a JavaScript, bez build kroku. [![Testy](https://github.com/kojdad-alt/RuGee/actions/workflows/testy.yml/badge.svg)](https://github.com/kojdad-alt/RuGee/actions/workflows/testy.yml)
```bash
python3 -m http.server 8000      # pak http://localhost:8000
node tests/simulace.mjs 1 600    # simulace hry bez prohlížeče
node nastroje/verze.mjs          # po každé změně kódu (otisky proti cache)
```

Jak všechno funguje do detailu: [docs/PODROBNOSTI.md](docs/PODROBNOSTI.md).
