// Strats & Economy-Daten.
// Laufwege (routes) und Positionen (positions) verwenden die Callout-Namen der Map,
// genau so, wie sie auf der Karte stehen. Unbekannte Namen werden ignoriert.
//
// buy: "pistol" | "eco" | "force" | "full"

export const BUY_LABEL = { pistol: "Pistol", eco: "Eco", force: "Force/Half", full: "Full Buy" };

export const STRATS = {
  Abyss: {
    note: "Kein Boden an den Rändern – wer runterfällt, stirbt. Sites sind offen, Mid-Kontrolle entscheidet die Rotationen.",
    pistol: {
      atk: "B-Rush über B Lobby/B Main mit allen 5. B Nest und B Danger zuerst mit Skills clearen, dann schnell planten.",
      def: "2 auf B (B Site + B Tower), 1 Mid Library, 2 auf A. Bei B-Rush sofort über B Link nachrotieren.",
    },
    atk: [
      {
        name: "Default (Map-Kontrolle)", type: "Default", buy: ["full"],
        desc: "Langsam Infos sammeln, Mid nehmen und dann je nach Info ausführen.",
        steps: ["2 Spieler A Lobby → A Main halten (Flash/Drone für Infos)", "1 Spieler Mid Bottom → Mid Catwalk", "2 Spieler B Lobby → B Main, B Nest checken", "Nach ~40 s auf die schwächere Seite collapsen"],
        routes: [["Attacker Spawn", "A Lobby", "A Main"], ["Attacker Spawn", "Mid Bottom", "Mid Catwalk"], ["Attacker Spawn", "B Lobby", "B Main"]],
      },
      {
        name: "A-Execute Main + Vent", type: "Execute", buy: ["full"],
        desc: "Zangenangriff auf A: 3 über Main, 2 über Mid Catwalk und A Vent zum A Tower.",
        steps: ["Smokes auf A Security und A Bridge", "Mid-Gruppe nimmt Mid Catwalk und drückt A Vent", "Main-Gruppe flasht über A Main rein", "Plant hinter Cover, Post-Plant aus A Main und A Tower"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Site"], ["Attacker Spawn", "Mid Bottom", "Mid Catwalk", "A Vent", "A Tower", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force", "pistol"],
        desc: "Alle 5 schnell über B Main – stark bei Force-Buys, weil viele Leute auf engem Raum ankommen.",
        steps: ["Smoke B Tower und B Link", "Flash über B Main, Entry checkt B Nest", "Zweiter Spieler clear B Danger", "Plant, 2 halten B Link, Rest Main"],
        routes: [["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
      {
        name: "Mid-Split auf B", type: "Split", buy: ["full"],
        desc: "2–3 durch Mid über Mid Library zu B Link, der Rest kommt gleichzeitig aus B Main.",
        steps: ["Mid-Gruppe nimmt Mid Bottom → Mid Library → Mid Top", "Main-Gruppe wartet in B Lobby auf Call", "Gleichzeitig reingehen: B Link + B Main"],
        routes: [["Attacker Spawn", "Mid Bottom", "Mid Library", "Mid Top", "B Link", "B Site"], ["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "Ausgewogen: je 2 auf A und B, 1 hält Mid und meldet Pushes.",
        steps: ["Mid-Spieler spielt passiv in Mid Library", "A Tower-Spieler hält A Vent", "B Tower-Spieler hält B Main, nicht zu früh peeken"],
        positions: [["A Site", 1], ["A Tower", 1], ["Mid Library", 1], ["B Site", 1], ["B Tower", 1]],
        routes: [["Mid Library", "Mid Top", "B Link"], ["Mid Library", "A Vent"]],
      },
      {
        name: "B-Stack (nach B-Runden)", type: "Stack", buy: ["full", "force"],
        desc: "Wenn der Gegner oft B spielt: 3 auf B, 1 Mid, 1 auf A als Info.",
        steps: ["A-Spieler spielt nur Info, nicht duellieren", "B wird mit Crossfire B Tower + B Site gehalten", "Mid rotiert sofort bei A-Call"],
        positions: [["A Site", 1], ["Mid Top", 1], ["B Site", 2], ["B Tower", 1]],
      },
    ],
  },

  Ascent: {
    note: "Mid ist der Schlüssel: Wer Mid Courtyard und Mid Catwalk kontrolliert, kann beide Sites angreifen. Türen (A/B) lassen sich schließen.",
    pistol: {
      atk: "B-Rush über B Main oder 4 B + 1 Mid für Infos. Vorher Mid Top kurz checken, damit kein Flank kommt.",
      def: "2 B, 2 A, 1 Mid Market. Mid-Spieler kann bei B-Rush in den Rücken spielen.",
    },
    atk: [
      {
        name: "Default Mid-Kontrolle", type: "Default", buy: ["full"],
        desc: "Mid übernehmen, dann über Mid Cubby auf A oder über Mid Market auf B.",
        steps: ["2 nehmen Mid Top → Mid Catwalk", "2 halten A Lobby (Lurk/Info)", "1 hält B Lobby", "Mit Mid-Kontrolle die Site wählen, die schwächer verteidigt wird"],
        routes: [["Attacker Spawn", "Mid Top", "Mid Catwalk"], ["Attacker Spawn", "A Lobby"], ["Attacker Spawn", "B Lobby"]],
      },
      {
        name: "A-Execute Main + Tree", type: "Execute", buy: ["full"],
        desc: "Main-Push und Catwalk-Gruppe über Mid Cubby zu A Tree gleichzeitig.",
        steps: ["Smokes auf A Garden/Heaven und A Tree", "Mid-Gruppe geht Mid Catwalk → Mid Cubby → A Tree", "Main-Gruppe flasht A Main und clear A Wine", "Plant default, Post-Plant aus A Main"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Site"], ["Attacker Spawn", "Mid Top", "Mid Catwalk", "Mid Cubby", "A Tree", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force", "pistol"],
        desc: "Schneller Push über B Main mit Smokes auf Boat House und B Site-Ecken.",
        steps: ["Smoke Boat House und Mid Market", "Flash über B Main", "Entry clear B Site, zweiter checkt Boat House", "Plant schnell, Market im Blick behalten"],
        routes: [["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
      {
        name: "Mid → B Split", type: "Split", buy: ["full"],
        desc: "2 über Mid Courtyard und Mid Market, 3 gleichzeitig über B Main.",
        steps: ["Mid-Gruppe nimmt Mid Courtyard und drückt Mid Market", "Main-Gruppe wartet am Ende von B Main", "Call: beide gleichzeitig, Market-Gruppe clear die Rückseite"],
        routes: [["Attacker Spawn", "Mid Top", "Mid Courtyard", "Mid Market", "B Site"], ["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
      {
        name: "Fake A, Hit B", type: "Fake", buy: ["full"],
        desc: "Skills auf A werfen, Gegner rotieren lassen, dann B nehmen.",
        steps: ["2 Spieler machen in A Main Lärm + Skills", "Rest wartet in B Lobby", "Nach Rotations-Info sofort B Main pushen"],
        routes: [["Attacker Spawn", "A Lobby", "A Main"], ["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 Mid, 2 B – Mid-Spieler entscheidet viel.",
        steps: ["A: einer A Site, einer A Garden für Crossfire", "Mid: Mid Market/Pizza, Info über Courtyard", "B: B Site + Boat House"],
        positions: [["A Site", 1], ["A Garden", 1], ["Mid Market", 1], ["B Site", 1], ["Boat House", 1]],
        routes: [["Mid Market", "B Site"], ["Mid Pizza", "A Garden"]],
      },
      {
        name: "Aggressive Mid-Kontrolle", type: "Setup", buy: ["full"],
        desc: "Mit 2 Spielern Mid Courtyard früh holen und Angreifern die Mid-Option nehmen.",
        steps: ["2 Spieler pushen Mid Bottom → Mid Courtyard mit Flash", "Danach in sichere Positionen zurückfallen", "Sites werden kurz mit je 1–2 gehalten"],
        positions: [["A Site", 1], ["Mid Bottom", 1], ["Mid Courtyard", 1], ["B Site", 2]],
      },
    ],
  },

  Bind: {
    note: "Kein Mid, dafür zwei Teleporter (A Teleporter ↔ B Teleporter). Rotationen sind lang – Fakes und TP-Plays funktionieren gut.",
    pistol: {
      atk: "A-Short Rush: Skills auf A Site, alle über A Short. Alternativ B über B Short (Hookah/B Window).",
      def: "2 A, 2 B, 1 Rotator nahe A Link/B Link. Auf Bind lohnt sich passives Spiel mit Crossfire.",
    },
    atk: [
      {
        name: "Default Split-Info", type: "Default", buy: ["full"],
        desc: "Alle vier Eingänge mit Infos belegen und dann auf die schwächere Seite gehen.",
        steps: ["1 A Lobby (A Bath), 1 A Short", "1 B Long, 2 B Short (B Window)", "Nach Infos collapsen"],
        routes: [["Attacker Spawn", "A Lobby", "A Bath"], ["Attacker Spawn", "Attacker Cave", "A Short"], ["Attacker Spawn", "B Fountain", "B Long"], ["Attacker Spawn", "B Link", "B Short"]],
      },
      {
        name: "A-Execute Bath + Short", type: "Execute", buy: ["full"],
        desc: "Zange auf A: 3 durch A Bath, 2 durch A Short über A Lamps.",
        steps: ["Smokes auf A Tower und A Cubby", "Bath-Gruppe flasht und clear A Site", "Short-Gruppe kommt über A Lamps", "Post-Plant aus A Bath und A Short"],
        routes: [["Attacker Spawn", "A Lobby", "A Bath", "A Site"], ["Attacker Spawn", "Attacker Cave", "A Short", "A Lamps", "A Site"]],
      },
      {
        name: "B-Execute Long + Hookah", type: "Execute", buy: ["full"],
        desc: "Zange auf B: 2 über B Long, 3 über B Short durch B Window.",
        steps: ["Smokes auf B Hall und B Elbow", "Hookah-Gruppe (B Short/B Window) flasht rein", "Long-Gruppe kommt über B Long gleichzeitig", "Plant und B Link halten"],
        routes: [["Attacker Spawn", "B Fountain", "B Long", "B Site"], ["Attacker Spawn", "B Link", "B Short", "B Window", "B Site"]],
      },
      {
        name: "TP-Fake", type: "Fake", buy: ["full"],
        desc: "A anspielen, dann per Teleporter auf B wechseln – Gegner rotieren zu früh.",
        steps: ["Mit 4 Skills in A Short/A Bath einsetzen", "Teleporter benutzen (Geräusch ist laut – timing wichtig)", "B Short + B Long schnell nehmen"],
        routes: [["Attacker Spawn", "Attacker Cave", "A Short", "A Teleporter"], ["B Teleporter", "B Long", "B Site"]],
      },
      {
        name: "B 5-Man Rush (Force)", type: "5-Man Push", buy: ["force", "pistol"],
        desc: "Alle über B Short (Hookah) – kurze Distanz, gut mit Shotguns/SMGs.",
        steps: ["Flash durch B Window", "Erste zwei clear B Site, der Rest B Window", "Plant und Rotationen aus B Link halten"],
        routes: [["Attacker Spawn", "B Link", "B Short", "B Window", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "Je 2 auf A und B, 1 flexibler Rotator.",
        steps: ["A: A Site + A Short (Lamps)", "B: B Site + B Window", "Rotator steht nahe B Link und hilft der angegriffenen Seite"],
        positions: [["A Site", 1], ["A Lamps", 1], ["B Link", 1], ["B Site", 1], ["B Window", 1]],
        routes: [["B Link", "B Exit", "A Link"]],
      },
      {
        name: "Retake-Setup", type: "Retake", buy: ["eco", "force"],
        desc: "Bei schwacher Ausrüstung: Sites nur mit Info halten, dann gemeinsam retaken.",
        steps: ["Je 1 Spieler pro Site spielt nur Info", "3 Spieler warten zentral (A Link/B Link)", "Retake nach Plant mit allen Skills gleichzeitig"],
        positions: [["A Site", 1], ["A Link", 1], ["B Link", 2], ["B Site", 1]],
      },
    ],
  },

  Breeze: {
    note: "Riesige Map mit langen Sichtlinien: Operator und Gewehre sind stark, Shotguns schwach. Mid Cannon und Mid Hall geben Zugriff auf beide Sites.",
    pistol: {
      atk: "A über A Lobby → A Shop mit Skills auf A Pyramids. Langsam genug spielen, damit man nicht in Langdistanz-Duelle läuft.",
      def: "2 A, 1 Mid, 2 B. Mit Pistolen eher auf mittlere Distanz und eng an Ecken spielen.",
    },
    atk: [
      {
        name: "Default Mid-Kontrolle", type: "Default", buy: ["full"],
        desc: "Mid über Mid Bottom und Mid Pillar sichern, dann A oder B.",
        steps: ["2 nehmen Mid Bottom → Mid Pillar", "2 halten A Lobby", "1 hält Mid Cannon/B Window", "Operator sichert lange Sichtlinien"],
        routes: [["Attacker Spawn", "Mid Bottom", "Mid Pillar"], ["Attacker Spawn", "A Lobby", "A Shop"], ["Attacker Spawn", "Mid Cannon", "B Window"]],
      },
      {
        name: "A-Execute Shop + Hall", type: "Execute", buy: ["full"],
        desc: "A Site von zwei Seiten: A Shop/A Pyramids und durch Mid Hall.",
        steps: ["Smokes auf A Bridge und Defender-Seite", "Shop-Gruppe geht über A Pyramids", "Hall-Gruppe drückt Mid Hall zur Site", "Plant hinter Pyramids"],
        routes: [["Attacker Spawn", "A Lobby", "A Shop", "A Pyramids", "A Site"], ["Attacker Spawn", "Mid Bottom", "Mid Hall", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force"],
        desc: "Alle über Mid Cannon und B Window/B Main – B ist kleiner und schneller zu nehmen.",
        steps: ["Smoke B Elbow und B Wall", "Flash über B Main", "Entry clear Back-Site, zweiter B Tunnel", "Plant und Tunnel halten"],
        routes: [["Attacker Spawn", "Mid Cannon", "B Window", "B Main", "B Site"]],
      },
      {
        name: "Mid → B Tunnel Split", type: "Split", buy: ["full"],
        desc: "2 über Mid Top in B Tunnel, 3 über B Main.",
        steps: ["Mid-Gruppe sichert Mid Top", "Tunnel-Gruppe geht durch B Tunnel", "Gleichzeitig mit Main-Gruppe reingehen"],
        routes: [["Attacker Spawn", "Mid Bottom", "Mid Pillar", "Mid Top", "B Tunnel", "B Site"], ["Attacker Spawn", "Mid Cannon", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "Weit auseinander – Rotationen dauern, also Infos früh callen.",
        steps: ["A: A Site + A Bridge", "Mid: Mid Nest mit Operator/Gewehr", "B: B Site + B Elbow"],
        positions: [["A Site", 1], ["A Bridge", 1], ["Mid Nest", 1], ["B Site", 1], ["B Elbow", 1]],
        routes: [["Mid Nest", "B Tunnel"], ["Mid Nest", "A Bridge"]],
      },
      {
        name: "Mid-Push mit Operator", type: "Setup", buy: ["full"],
        desc: "Mid früh mit Operator halten und Pushes durch Mid stoppen.",
        steps: ["Operator in Mid Nest oder Mid Top", "Ein Spieler unterstützt mit Flash", "Bei Kill sofort Info an alle"],
        positions: [["A Site", 1], ["Mid Top", 1], ["Mid Nest", 1], ["B Site", 1], ["B Wall", 1]],
      },
    ],
  },

  Corrode: {
    note: "Neuere Map – die Strats sind aus dem Layout der Callouts abgeleitet. Testet sie im Team und passt sie an.",
    pistol: {
      atk: "B über B Lobby → B Main mit Skills auf B Tower. Mid kurz checken, damit niemand über Mid Bottom flankt.",
      def: "2 A, 1 Mid, 2 B. Mid-Spieler hält Mid Top und kann zu beiden Sites rotieren.",
    },
    atk: [
      {
        name: "Default", type: "Default", buy: ["full"],
        desc: "Infos auf A, Mid und B sammeln, dann collapsen.",
        steps: ["2 A Lobby → A Main", "1 Mid Bottom → Mid Stairs", "2 B Lobby → B Main", "Auf die schwächere Seite gehen"],
        routes: [["Attacker Spawn", "A Lobby", "A Main"], ["Attacker Spawn", "Mid Bottom", "Mid Stairs"], ["Attacker Spawn", "B Lobby", "B Main"]],
      },
      {
        name: "A-Execute Main + Link", type: "Execute", buy: ["full"],
        desc: "A Main und durch Mid zu A Link gleichzeitig.",
        steps: ["Smokes auf A Crane und A Elbow", "Main-Gruppe über A Main → A Pocket/A Yard", "Mid-Gruppe über Mid Bottom → A Link", "Plant zentral, Post-Plant aus A Main"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Yard", "A Site"], ["Attacker Spawn", "Mid Bottom", "A Link", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force", "pistol"],
        desc: "Alle über B Main – schnell und mit vielen Flashes.",
        steps: ["Smoke B Tower und B Arch", "Flash über B Main", "Entry clear B Site, zweiter B Link", "Plant und B Link halten"],
        routes: [["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
      {
        name: "Mid → B Split", type: "Split", buy: ["full"],
        desc: "2 durch Mid zu B Link, 3 über B Main.",
        steps: ["Mid-Gruppe nimmt Mid Bottom und geht B Link", "Main-Gruppe wartet in B Main auf Call", "Gleichzeitig reingehen"],
        routes: [["Attacker Spawn", "Mid Bottom", "B Link", "B Site"], ["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "Je 2 auf den Sites, 1 Mid.",
        steps: ["A: A Site + A Yard", "Mid: Mid Top", "B: B Site + B Tower"],
        positions: [["A Site", 1], ["A Yard", 1], ["Mid Top", 1], ["B Site", 1], ["B Tower", 1]],
        routes: [["Mid Top", "A Link"], ["Mid Top", "B Link"]],
      },
      {
        name: "Mid-Kontrolle", type: "Setup", buy: ["full"],
        desc: "Mit 2 Spielern Mid halten, um Splits über A Link/B Link zu verhindern.",
        steps: ["2 Spieler Mid Top/Mid Window", "Sites mit je 1–2 Spielern", "Bei Push sofort Info"],
        positions: [["A Site", 1], ["Mid Window", 1], ["Mid Top", 1], ["B Site", 2]],
      },
    ],
  },

  Fracture: {
    note: "Angreifer spawnen in der Mitte und können beide Sites von zwei Seiten angreifen (über Attacker Bridge oben). Zangen-Angriffe sind hier am stärksten.",
    pistol: {
      atk: "A-Zange: 3 über A Main, 2 über Attacker Bridge → A Gate. Gleichzeitig ankommen ist entscheidend.",
      def: "2 A, 2 B, 1 Mid nahe Defender Spawn. Auf Fracture eher zurückhaltend spielen, weil man leicht von hinten getroffen wird.",
    },
    atk: [
      {
        name: "A-Zange Main + Dish", type: "Execute", buy: ["full", "force"],
        desc: "Die Signatur-Strat: A von unten (A Main) und oben (A Gate/A Dish) gleichzeitig.",
        steps: ["2 Spieler über Attacker Bridge → A Gate → A Dish", "3 Spieler über A Main → A Door", "Smokes auf A Drop und A Link", "Gleichzeitiger Push, Plant in der Mitte"],
        routes: [["Attacker Spawn", "A Main", "A Site"], ["Attacker Bridge", "A Gate", "A Dish", "A Site"]],
      },
      {
        name: "B-Zange Main + Arcade", type: "Execute", buy: ["full", "force"],
        desc: "B von unten (B Main/B Tree) und oben über Bench → B Arcade.",
        steps: ["2 Spieler über Attacker Bridge → Bench → B Arcade", "3 Spieler über B Tree → B Main", "Smokes auf B Tower und B Generator", "Gleichzeitiger Push"],
        routes: [["Attacker Spawn", "B Tree", "B Main", "B Site"], ["Attacker Bridge", "Bench", "B Arcade", "B Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["force", "pistol"],
        desc: "Alle über B Main – gut bei schwachem Buy.",
        steps: ["Flash über B Main", "Entry clear B Tower", "Plant und B Arcade beobachten"],
        routes: [["Attacker Spawn", "B Tree", "B Main", "B Site"]],
      },
      {
        name: "Default Info + Lurk", type: "Default", buy: ["full"],
        desc: "Einer lurkt oben über die Bridge, Rest sammelt Infos unten.",
        steps: ["1 Spieler oben Attacker Bridge", "2 A Main, 2 B Main", "Nach Info: Zange auf die schwächere Site"],
        routes: [["Attacker Spawn", "A Main"], ["Attacker Spawn", "B Main"], ["Attacker Bridge", "A Gate"]],
      },
    ],
    def: [
      {
        name: "Anti-Zange 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "Jede Site wird so gehalten, dass man nicht von hinten erwischt wird.",
        steps: ["A: A Site + A Drop (schaut zur Gate-Seite)", "B: B Site + B Tower", "Mitte: Defender Spawn/B Generator für schnelle Rotation"],
        positions: [["A Site", 1], ["A Drop", 1], ["Defender Spawn", 1], ["B Site", 1], ["B Tower", 1]],
        routes: [["Defender Spawn", "A Link"], ["Defender Spawn", "B Link"]],
      },
      {
        name: "Aggressive Bridge-Info", type: "Setup", buy: ["full"],
        desc: "Ein Spieler gibt Info von A Dish oder B Arcade über die Bridge-Seite.",
        steps: ["Info-Spieler mit Skills (Kamera/Trip) früh", "Nach Info zurückfallen", "Sites mit je 2 halten"],
        positions: [["A Dish", 1], ["A Site", 1], ["B Arcade", 1], ["B Site", 2]],
      },
    ],
  },

  Haven: {
    note: "Drei Sites (A, B, C). Verteidiger sind dünn verteilt – schnelle Executes und Fakes funktionieren sehr gut.",
    pistol: {
      atk: "C-Rush über C Long mit Smoke auf C Link. Oder schneller B-Hit durch Mid Courtyard.",
      def: "2 A, 1 B, 2 C. B-Spieler ist der Rotator. Bei Pistol nicht zu weit auseinander spielen.",
    },
    atk: [
      {
        name: "Default", type: "Default", buy: ["full"],
        desc: "Infos von allen drei Sites sammeln.",
        steps: ["2 A Lobby (A Long/A Sewer)", "1 Mid Courtyard", "2 C Lobby (C Long) / Garage", "Auf die schwächste Site gehen"],
        routes: [["Attacker Spawn", "A Lobby"], ["Attacker Spawn", "Mid Courtyard"], ["Attacker Spawn", "C Lobby"]],
      },
      {
        name: "A-Execute Long + Sewer", type: "Execute", buy: ["full"],
        desc: "Zange auf A: über A Long und A Sewer.",
        steps: ["Smokes auf A Tower/Heaven und A Link", "Long-Gruppe flasht über A Long", "Sewer-Gruppe kommt durch A Sewer", "Plant und A Link halten"],
        routes: [["Attacker Spawn", "A Lobby", "A Long", "A Site"], ["Attacker Spawn", "A Lobby", "A Sewer", "A Site"]],
      },
      {
        name: "C-Execute Long + Garage", type: "Execute", buy: ["full"],
        desc: "C Long plus Garage/C Window aus der Mitte.",
        steps: ["Smoke C Link und Cubby-Ecke", "Long-Gruppe über C Long", "Garage-Gruppe über Mid Doors → C Garage → C Window", "Plant, C Link halten"],
        routes: [["Attacker Spawn", "C Lobby", "C Long", "C Site"], ["Attacker Spawn", "Mid Doors", "C Garage", "C Window", "C Site"]],
      },
      {
        name: "B 5-Man Rush", type: "5-Man Push", buy: ["force", "pistol", "full"],
        desc: "Schnell durch Mid Courtyard auf B – B ist oft nur mit 1 Spieler besetzt.",
        steps: ["Smoke Back-Seite", "Alle durch Mid Courtyard", "Plant und Rotationen aus A Link/C Link halten"],
        routes: [["Attacker Spawn", "Mid Courtyard", "B Site"]],
      },
      {
        name: "Fake C, Hit A", type: "Fake", buy: ["full"],
        desc: "Skills auf C, dann A mit allen.",
        steps: ["2 Spieler machen in C Long Druck", "Rest wartet in A Lobby", "Nach Rotation A Long + A Sewer"],
        routes: [["Attacker Spawn", "C Lobby", "C Long"], ["Attacker Spawn", "A Lobby", "A Long", "A Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 B, 2 C.",
        steps: ["A: A Site + A Sewer", "B: B Site (Rotator)", "C: C Site + C Link"],
        positions: [["A Site", 1], ["A Sewer", 1], ["B Site", 1], ["C Site", 1], ["C Link", 1]],
        routes: [["B Site", "Back", "A Link"], ["B Site", "C Link"]],
      },
      {
        name: "Aggressive Garage", type: "Setup", buy: ["full"],
        desc: "Ein Spieler pusht früh C Garage und nimmt Angreifern die Mid-Option.",
        steps: ["Garage-Spieler mit Flash, früh Info", "C wird von C Site aus gehalten", "Danach zurückfallen"],
        positions: [["A Site", 1], ["A Link", 1], ["C Garage", 1], ["C Site", 1], ["B Site", 1]],
      },
    ],
  },

  Icebox: {
    note: "Viele vertikale Positionen und Ecken. A Belt/A Nest und B Yellow sind die wichtigsten Wege; Mid (Mid Blue/B Tube) verbindet zu B Kitchen.",
    pistol: {
      atk: "B über B Yellow mit Skills auf B Snowman und Back. Mid kurz mit einem Spieler checken.",
      def: "2 A, 3 B oder 2-1-2. B ist der Hauptangriffspunkt – dort mehr Leute.",
    },
    atk: [
      {
        name: "Default", type: "Default", buy: ["full"],
        desc: "Infos über A Belt, Mid und B Yellow.",
        steps: ["2 A Belt", "1 Mid Blue", "2 B Garage → B Green", "Collapse auf die schwächere Seite"],
        routes: [["Attacker Spawn", "A Belt"], ["Attacker Spawn", "Mid Blue"], ["Attacker Spawn", "B Garage", "B Green"]],
      },
      {
        name: "B-Execute Yellow + Kitchen", type: "Execute", buy: ["full"],
        desc: "B Yellow und durch Mid über B Tube zur B Kitchen.",
        steps: ["Smokes auf B Snowman und Back", "Yellow-Gruppe flasht über B Yellow", "Mid-Gruppe über Mid Blue → B Tube → B Kitchen", "Plant, Rotation aus Back halten"],
        routes: [["Attacker Spawn", "B Garage", "B Green", "B Yellow", "B Site"], ["Attacker Spawn", "Mid Blue", "B Tube", "B Kitchen", "B Site"]],
      },
      {
        name: "A-Execute Belt + Screen", type: "Execute", buy: ["full"],
        desc: "A über A Nest/A Pipes und über Mid Pallet zu A Screen.",
        steps: ["Smoke A Rafters und A Screen", "Belt-Gruppe über A Belt → A Nest", "Mid-Gruppe über Mid Pallet → A Screen", "Plant default, Post-Plant aus A Belt"],
        routes: [["Attacker Spawn", "A Belt", "A Nest", "A Site"], ["Attacker Spawn", "Mid Blue", "Mid Pallet", "A Screen", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["force", "pistol"],
        desc: "Alle über B Yellow, schnell planten.",
        steps: ["Flash über B Yellow", "Entry clear B Snowman", "Plant und B Kitchen beobachten"],
        routes: [["Attacker Spawn", "B Garage", "B Yellow", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 Mid, 2 B.",
        steps: ["A: A Site + A Rafters", "Mid: Mid Boiler (Kitchen/Blue im Blick)", "B: B Site + B Snowman"],
        positions: [["A Site", 1], ["A Rafters", 1], ["Mid Boiler", 1], ["B Site", 1], ["B Snowman", 1]],
        routes: [["Mid Boiler", "B Kitchen"], ["Mid Boiler", "A Screen"]],
      },
      {
        name: "B-Stack", type: "Stack", buy: ["full", "force"],
        desc: "Wenn der Gegner oft B spielt: 3 auf B.",
        steps: ["B: B Site, B Snowman, B Kitchen", "A: 1 Spieler nur Info", "Mid rotiert sofort bei A-Call"],
        positions: [["A Site", 1], ["Mid Boiler", 1], ["B Site", 1], ["B Snowman", 1], ["B Kitchen", 1]],
      },
    ],
  },

  Lotus: {
    note: "Drei Sites mit Drehtüren (C Door, A Door) und einer zerstörbaren Wand. Lange Rotationen – Fakes und schnelle Executes sind stark.",
    pistol: {
      atk: "B Rush über B Main – kurze Wege, B ist klein. Alternativ C über C Mound mit Smoke auf C Hall.",
      def: "1–2 A, 1 B, 2 C. B-Spieler hilft beiden Seiten.",
    },
    atk: [
      {
        name: "Default", type: "Default", buy: ["full"],
        desc: "Infos auf A Main, B Main und C Main.",
        steps: ["2 A Lobby → A Root", "1 B Main", "2 C Lobby → C Mound", "Auf die schwächste Site gehen"],
        routes: [["Attacker Spawn", "A Lobby", "A Root"], ["Attacker Spawn", "B Main"], ["Attacker Spawn", "C Lobby", "C Mound"]],
      },
      {
        name: "A-Execute Main + Door", type: "Execute", buy: ["full"],
        desc: "A über A Main/A Rubble und A Door.",
        steps: ["Smokes auf A Top und A Hut", "Main-Gruppe über A Root → A Main → A Rubble", "Door-Gruppe über A Door", "Plant, Post-Plant aus A Main"],
        routes: [["Attacker Spawn", "A Lobby", "A Root", "A Main", "A Rubble", "A Site"], ["Attacker Spawn", "A Lobby", "A Root", "A Door", "A Site"]],
      },
      {
        name: "C-Execute Main + Door", type: "Execute", buy: ["full"],
        desc: "C über C Mound/C Main und durch C Door aus B Main.",
        steps: ["Smokes auf C Hall und C Bend", "Main-Gruppe über C Mound → C Main", "Door-Gruppe durch C Door", "Plant und C Link halten"],
        routes: [["Attacker Spawn", "C Lobby", "C Mound", "C Main", "C Site"], ["Attacker Spawn", "B Main", "C Door", "C Site"]],
      },
      {
        name: "B 5-Man Rush", type: "5-Man Push", buy: ["force", "pistol", "full"],
        desc: "Alle durch B Main – B ist klein und schnell genommen.",
        steps: ["Smoke B Upper und A Link-Seite", "Flash über B Main", "Plant und Rotationen aus C Link/A Link halten"],
        routes: [["Attacker Spawn", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 B, 2 C.",
        steps: ["A: A Site + A Tree", "B: B Site / B Upper (Rotator)", "C: C Site + C Hall"],
        positions: [["A Site", 1], ["A Tree", 1], ["B Upper", 1], ["C Site", 1], ["C Hall", 1]],
        routes: [["B Upper", "A Link"], ["B Upper", "C Link"]],
      },
      {
        name: "Aggressive C Mound", type: "Setup", buy: ["full"],
        desc: "Ein Spieler holt früh Info auf C Mound/C Main.",
        steps: ["Info-Spieler mit Flash/Recon", "Nach Info zurück auf C Site", "A und B halten passiv"],
        positions: [["A Site", 1], ["A Top", 1], ["B Site", 1], ["C Main", 1], ["C Site", 1]],
      },
    ],
  },

  Pearl: {
    note: "Lange Mid mit vielen Verbindungen. Wer Mid (Mid Plaza, Mid Connector) hat, kann A Link und B Link spielen.",
    pistol: {
      atk: "B über Mid Shops → B Ramp → B Main mit Smoke auf B Tower. A Main ist für Pistol meist zu offen.",
      def: "2 A, 1 Mid, 2 B. Mid-Spieler hält Mid Connector und hilft bei B Link/A Link.",
    },
    atk: [
      {
        name: "Default Mid-Kontrolle", type: "Default", buy: ["full"],
        desc: "Mid nehmen und dann über A Link oder B Link splitten.",
        steps: ["2 Mid Top → Mid Plaza → Mid Doors", "2 A Restaurant/Art", "1 B Ramp", "Mit Mid-Kontrolle entscheiden"],
        routes: [["Attacker Spawn", "Mid Top", "Mid Plaza", "Mid Doors"], ["Attacker Spawn", "A Restaurant", "Art"], ["Attacker Spawn", "Mid Shops", "B Ramp"]],
      },
      {
        name: "A-Execute Main + Link", type: "Execute", buy: ["full"],
        desc: "A Main über Art plus Mid über Mid Connector zu A Link.",
        steps: ["Smokes auf A Secret und A Dugout", "Main-Gruppe über A Restaurant → Art → A Main", "Mid-Gruppe über Mid Doors → Mid Connector → A Link", "Plant default"],
        routes: [["Attacker Spawn", "A Restaurant", "Art", "A Main", "A Site"], ["Attacker Spawn", "Mid Top", "Mid Doors", "Mid Connector", "A Link", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force", "pistol"],
        desc: "Alle über B Ramp → B Main.",
        steps: ["Smoke B Tower und B Hall", "Flash über B Main", "Entry clear B Screen, zweiter B Hall", "Plant, B Link halten"],
        routes: [["Attacker Spawn", "Mid Shops", "B Ramp", "B Main", "B Site"]],
      },
      {
        name: "Mid → B Link Split", type: "Split", buy: ["full"],
        desc: "2 über Mid Plaza zu B Link, 3 über B Main.",
        steps: ["Mid-Gruppe nimmt Mid Plaza → B Link", "Main-Gruppe wartet am Ende von B Main", "Gleichzeitig rein"],
        routes: [["Attacker Spawn", "Mid Top", "Mid Plaza", "B Link", "B Site"], ["Attacker Spawn", "Mid Shops", "B Ramp", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 Mid, 2 B.",
        steps: ["A: A Site + A Flowers", "Mid: Mid Connector", "B: B Site + B Tower"],
        positions: [["A Site", 1], ["A Flowers", 1], ["Mid Connector", 1], ["B Site", 1], ["B Tower", 1]],
        routes: [["Mid Connector", "A Link"], ["Mid Connector", "Mid Doors", "B Link"]],
      },
      {
        name: "Mid-Push", type: "Setup", buy: ["full"],
        desc: "Früh mit 2 Spielern Mid Plaza holen, um Splits zu verhindern.",
        steps: ["2 Spieler Mid Doors → Mid Plaza mit Flash", "Danach zurück zu Mid Connector/B Link", "Sites mit je 1–2"],
        positions: [["A Site", 1], ["Mid Doors", 1], ["Mid Plaza", 1], ["B Site", 1], ["B Tower", 1]],
      },
    ],
  },

  Split: {
    note: "Vertikale Map mit Seilen (A Rafters, B Rafters). Mid (Mid Top/Mid Vent/Mid Mail) gibt Zugriff auf A Ramps und B Tower/Heaven.",
    pistol: {
      atk: "B über B Lobby → B Garage mit Smoke auf B Rafters. Oder A Main mit allen 5.",
      def: "2 A, 1 Mid, 2 B. Mid-Spieler hält Mid Vent/Mail und rotiert.",
    },
    atk: [
      {
        name: "Default Mid-Kontrolle", type: "Default", buy: ["full"],
        desc: "Mid übernehmen, dann über A Ramps oder B Tower gehen.",
        steps: ["2 Mid Bottom → Mid Top", "2 A Lobby", "1 B Lobby", "Mit Mid-Kontrolle die Site wählen"],
        routes: [["Attacker Spawn", "Mid Bottom", "Mid Top"], ["Attacker Spawn", "A Lobby"], ["Attacker Spawn", "B Lobby"]],
      },
      {
        name: "A-Execute Main + Ramps", type: "Execute", buy: ["full"],
        desc: "A Main plus Mid über A Ramps.",
        steps: ["Smokes auf A Rafters/Heaven und A Screens", "Main-Gruppe über A Lobby → A Main", "Mid-Gruppe über Mid Top → A Ramps", "Plant, Post-Plant aus A Main"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Site"], ["Attacker Spawn", "Mid Bottom", "Mid Top", "A Ramps", "A Site"]],
      },
      {
        name: "B-Execute Garage + Heaven", type: "Execute", buy: ["full"],
        desc: "B Garage plus Mid über Mid Mail zu B Tower.",
        steps: ["Smokes auf B Rafters und B Alley", "Garage-Gruppe über B Lobby → B Garage", "Mid-Gruppe über Mid Mail → B Tower", "Plant, B Stairs halten"],
        routes: [["Attacker Spawn", "B Lobby", "B Garage", "B Site"], ["Attacker Spawn", "Mid Bottom", "Mid Mail", "B Tower", "B Site"]],
      },
      {
        name: "A 5-Man Push", type: "5-Man Push", buy: ["force", "pistol"],
        desc: "Alle über A Main mit Flashes.",
        steps: ["Smoke A Rafters und A Screens", "Flash über A Main", "Plant default"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 Mid, 2 B.",
        steps: ["A: A Site + A Rafters", "Mid: Mid Vent", "B: B Site + B Rafters"],
        positions: [["A Site", 1], ["A Rafters", 1], ["Mid Vent", 1], ["B Site", 1], ["B Rafters", 1]],
        routes: [["Mid Vent", "A Ramps"], ["Mid Vent", "B Stairs"]],
      },
      {
        name: "Mid-Kontrolle", type: "Setup", buy: ["full"],
        desc: "Mid mit 2 Spielern halten, Sites mit je 1–2.",
        steps: ["Mid Top + Mid Mail besetzt", "Früh Info, dann zurück", "Rotation über A Ramps/B Stairs"],
        positions: [["A Site", 1], ["Mid Top", 1], ["Mid Mail", 1], ["B Site", 1], ["B Rafters", 1]],
      },
    ],
  },

  Summit: {
    note: "Neue Map – die Strats sind aus dem Layout der Callouts abgeleitet. Testet sie im Team und passt sie an.",
    pistol: {
      atk: "B über B Lobby → B Main mit Skills auf B Tower und B Trophy. Mid Tiles kurz checken.",
      def: "2 A, 1 Mid, 2 B. Mid-Spieler hält Mid Fountain/Mid Bend und rotiert.",
    },
    atk: [
      {
        name: "Default", type: "Default", buy: ["full"],
        desc: "Infos auf A Lobby, Mid und B Lobby sammeln.",
        steps: ["2 A Lobby → A Main", "1 Mid Top → Mid Fountain", "2 B Lobby", "Collapse auf die schwächere Seite"],
        routes: [["Attacker Spawn", "A Lobby", "A Main"], ["Attacker Spawn", "Mid Tiles", "Mid Top", "Mid Fountain"], ["Attacker Spawn", "B Lobby"]],
      },
      {
        name: "A-Execute Main + Link", type: "Execute", buy: ["full"],
        desc: "A Main über A Garden plus Mid über Mid Bend zu A Link.",
        steps: ["Smokes auf A Hall und Art", "Main-Gruppe über A Main → A Garden", "Mid-Gruppe über Mid Fountain → Mid Bend → A Link", "Plant, Post-Plant aus A Garden"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Garden", "A Site"], ["Attacker Spawn", "Mid Top", "Mid Fountain", "Mid Bend", "A Link", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force", "pistol"],
        desc: "Alle über B Lobby → B Main.",
        steps: ["Smoke B Tower und B Gym", "Flash über B Main", "Entry clear B Site, zweiter B Trophy", "Plant, B Link halten"],
        routes: [["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
      {
        name: "Mid → B Split", type: "Split", buy: ["full"],
        desc: "2 über Mid Tiles und B Link, 3 über B Main.",
        steps: ["Mid-Gruppe über Mid Tiles → B Link", "Main-Gruppe wartet in B Main", "Gleichzeitig rein"],
        routes: [["Attacker Spawn", "Mid Tiles", "B Link", "B Site"], ["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 Mid, 2 B.",
        steps: ["A: A Site + A Garden", "Mid: Mid Bottom/Mid Window", "B: B Site + B Trophy"],
        positions: [["A Site", 1], ["A Garden", 1], ["Mid Bottom", 1], ["B Site", 1], ["B Trophy", 1]],
        routes: [["Mid Bottom", "A Link"], ["Mid Bottom", "B Link"]],
      },
      {
        name: "Mid-Kontrolle", type: "Setup", buy: ["full"],
        desc: "Mit 2 Spielern Mid Fountain/Mid Window halten.",
        steps: ["2 Spieler Mid", "Sites mit je 1–2", "Bei Push sofort Info"],
        positions: [["A Site", 1], ["Mid Window", 1], ["Mid Fountain", 1], ["B Site", 1], ["B Tower", 1]],
      },
    ],
  },

  Sunset: {
    note: "Kompakte Map mit wichtiger Mid (Mid Courtyard/Mid Top). Mid-Kontrolle öffnet A Link und B Market.",
    pistol: {
      atk: "B über B Lobby → B Main mit Smoke auf B Market. Oder A Main mit allen 5.",
      def: "2 A, 1 Mid, 2 B. Mid-Spieler hält Mid Top und kann B Market/A Link spielen.",
    },
    atk: [
      {
        name: "Default Mid-Kontrolle", type: "Default", buy: ["full"],
        desc: "Mid nehmen, dann A Link oder B Market.",
        steps: ["2 Mid Tiles → Mid Courtyard", "2 A Lobby", "1 B Lobby", "Mit Mid die Site wählen"],
        routes: [["Attacker Spawn", "Mid Tiles", "Mid Courtyard"], ["Attacker Spawn", "A Lobby"], ["Attacker Spawn", "B Lobby"]],
      },
      {
        name: "A-Execute Main + Link", type: "Execute", buy: ["full"],
        desc: "A Main plus Mid über A Link.",
        steps: ["Smokes auf Alley und A Elbow", "Main-Gruppe über A Lobby → A Main", "Mid-Gruppe über Mid Courtyard → A Link", "Plant default"],
        routes: [["Attacker Spawn", "A Lobby", "A Main", "A Site"], ["Attacker Spawn", "Mid Tiles", "Mid Courtyard", "A Link", "A Site"]],
      },
      {
        name: "B 5-Man Push", type: "5-Man Push", buy: ["full", "force", "pistol"],
        desc: "Alle über B Lobby → B Main.",
        steps: ["Smoke B Market und Boba", "Flash über B Main", "Plant, B Market halten"],
        routes: [["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
      {
        name: "Mid → B Market Split", type: "Split", buy: ["full"],
        desc: "2 über Mid Top zu B Market, 3 über B Main.",
        steps: ["Mid-Gruppe nimmt Mid Courtyard → Mid Top → B Market", "Main-Gruppe wartet in B Main", "Gleichzeitig rein"],
        routes: [["Attacker Spawn", "Mid Bottom", "Mid Courtyard", "Mid Top", "B Market", "B Site"], ["Attacker Spawn", "B Lobby", "B Main", "B Site"]],
      },
    ],
    def: [
      {
        name: "Standard 2-1-2", type: "Setup", buy: ["full", "force"],
        desc: "2 A, 1 Mid, 2 B.",
        steps: ["A: A Site + Alley", "Mid: Mid Top", "B: B Site + Boba"],
        positions: [["A Site", 1], ["Alley", 1], ["Mid Top", 1], ["B Site", 1], ["Boba", 1]],
        routes: [["Mid Top", "B Market"], ["Mid Top", "A Link"]],
      },
      {
        name: "Mid-Push", type: "Setup", buy: ["full"],
        desc: "Mit 2 Spielern früh Mid Courtyard holen.",
        steps: ["2 Spieler pushen Mid Top → Mid Courtyard", "Danach zurück", "Sites mit je 1–2"],
        positions: [["A Site", 1], ["Mid Courtyard", 1], ["Mid Top", 1], ["B Site", 1], ["B Market", 1]],
      },
    ],
  },
};

// ------------------------------------------------------------------
// Economy (Preise können sich mit Patches ändern – im Spiel prüfen)
// ------------------------------------------------------------------
export const FULL_BUY = 3900; // Gewehr 2900 + Heavy Shield 1000
export const LOSS_BONUS = [1900, 2400, 2900]; // 1., 2., ab 3. verlorene Runde in Folge
export const WIN_REWARD = 3000;
export const MAX_CREDITS = 9000;

export const ECON = [
  {
    id: "pistol", title: "Pistol-Runde", when: "Runde 1 und 13 · jeder hat 800 Credits",
    buy: ["Ghost (500) + 1 Skill", "Light Shield (400) + Skills, mit Classic", "Sheriff (800) für sichere Aimer", "Nur Skills (Flashes/Smokes) + Classic"],
    tips: ["Gemeinsam spielen, nicht verteilen", "Utility ist wertvoller als eine teure Pistole", "Angreifer: schnell planten bringt +300 für alle"],
  },
  {
    id: "eco", title: "Eco / Save", when: "Team kann nicht voll kaufen, aber nächste Runde schon",
    buy: ["Nichts oder nur Classic", "Max. so viel ausgeben, dass nächste Runde 3900 bleiben (siehe Rechner)", "Evtl. Sheriff/Ghost für einen Spieler"],
    tips: ["Zusammen stacken und Waffen vom Gegner holen", "Als Angreifer: auf Picks und Plant spielen", "Als Verteidiger: ein Retake nur, wenn sinnvoll – sonst Waffen retten"],
  },
  {
    id: "force", title: "Force / Half Buy", when: "Sparen bringt nichts mehr oder die Runde ist entscheidend",
    buy: ["Spectre (1600) + Light Shield (400)", "Bulldog (2050) / Marshal (950)", "Judge (1850) für enge Positionen", "Stinger (1100) + Light Shield"],
    tips: ["Enge Ecken und kurze Distanzen suchen", "Gemeinsam pushen (5-Man), nicht einzeln duellieren", "Nach Pistol-Sieg des Gegners oft sinnvoll in Runde 2"],
  },
  {
    id: "full", title: "Full Buy", when: "Jeder hat mindestens 3900 Credits",
    buy: ["Vandal oder Phantom (2900) + Heavy Shield (1000)", "Operator (4700) für den AWPer, wenn das Geld reicht", "Alle Skills kaufen"],
    tips: ["Wer mehr hat, kauft für Teammates (Drops)", "Volle Utility nutzen – Execute-Strats spielen", "Nicht alles für einen Operator opfern, wenn das Team dann nicht voll ist"],
  },
  {
    id: "bonus", title: "Bonus-Runde", when: "Nach gewonnener Pistol-Runde (Runde 2/14)",
    buy: ["Die Pistolen-Waffen behalten", "SMG/Shotgun dazu: Spectre, Stinger, Judge", "Light Shield"],
    tips: ["Gegner hat meist Eco – nicht in Gewehr-Duelle auf lange Distanz laufen", "Wenn verloren: in Runde 3 meistens Save"],
  },
  {
    id: "ot", title: "Overtime", when: "Ab Runde 25 · jede Runde gleiches Startgeld",
    buy: ["Full Buy für alle", "Operator, wenn er zur Strat passt"],
    tips: ["Seiten wechseln jede Runde", "Jede Runde ist ein Full-Buy – beste Strats spielen"],
  },
];
