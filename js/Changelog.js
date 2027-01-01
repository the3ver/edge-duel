window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const CURRENT_VERSION = 'v3.9';

  const CHANGELOG = [
    {
      version: 'v3.9',
      title: 'Komplettes Charakter-Redesign: Artikuliert, Helme, Umhänge & Kampf-Posen!',
      highlights: [
        'Alle Kämpfer komplett neu gezeichnet: Athletischer V-Torso mit Brustpanzer, leuchtendem Energie-Kern, Schulterpanzern, Gürtel, animierten Knie-/Bein-Gelenken, Schienbeinschonern, Kampfstiefeln & beweglichen Armen mit Panzerhandschuhen',
        'Einzigartige Krieger-Designs für jeden Charakter: KARMESIN (Samurai-Kabuto-Helm + wehender Kampfschal), PHANTOM (Cyber-Ninja-Kapuze + Schattenbänder), TITAN (Ritter-Vollhelm + schwere Schultern), VOLT (Speedster-Helm + goldene Blitz-Finnen) & BLUTMOND (gehörnte Vampir-Krone + zerfetzter Umhang)',
        'Dynamische Atem-, Lauf-, Sprung- & Block-Haltung + goldene Boss-Aura-Krone für Story-Bosse!'
      ]
    },
    {
      version: 'v3.8',
      title: 'Betretbare Mondkrater, echtes Map-Terrain & konstante Arena-Mechaniken!',
      highlights: [
        'Echtes Höhen-Terrain (getFloorY) auf den Maps: Auf dem Mond & Mondfinsternis laufen und springen Kämpfer jetzt wirklich IN die 3D-Mondkrater hinein und wieder heraus!',
        'Jede Arena hat konstante, spielbare Besonderheiten & Partikel: Erhöhtes Holz-Podest + Sakura-Blüten (Dojo), 2 Aufwind-Schächte (Plattformen), gewölbte Brücke + Nebelschlucht (Brücke), glühendes Energie-Schmiedegitter (Schmiede), Eishügel + Eispartikel (Gletscher), 2 Tempo-Runen (Zitadelle), Basalt-Hänge + Lava (Vulkan), Cyber-Boost-Streifen (Hyper) & Zeit-Rifts + Tempelstufen (Zeit-Nexus)'
      ]
    },
    {
      version: 'v3.7',
      title: 'Dark-Obsidian Menü-Redesign, Map-Features (Mondkrater & mehr) & Kämpfer-Polish',
      highlights: [
        'Komplett neues Dark-Obsidian & Brushed-Metal Menü- und HUD-Design mit Carbon-Mikrotextur, leuchtendem EDGE-DUEL-Logo, glänzenden 3D-Balken & leuchtenden Action-Buttons',
        'Passende Map-Umgebungen & Details auf allen 12 Arenen: 3D-Mondkrater & Mondstaub (Mond), Sakura-Blüten & Laternen (Dojo), Polarlichter, Eiszapfen & Schnee (Gletscher), blubbernde Lava & Funken (Vulkan/Schmiede), beleuchtete Skyline & Hover-Verkehr (Plattformen), Nebelschlucht (Brücke), schwebende Runenkristalle (Zitadelle) & rotierende Zahnräder (Zeit-Nexus)',
        'Saubereres 2-Ton-Cel-Shading für alle Kämpfer & geschmeidige, zulaufende Energie-Schwerthiebe statt klobiger Bögen'
      ]
    },
    {
      version: 'v3.6',
      title: 'HD-Texturen (Arenen, Kämpfer & Menü) + Event/Controller-Fix',
      highlights: [
        'Prozedurale HD-Oberflächen-Texturen für alle 12 Arenen: Steinblöcke, gebürstetes Metall mit Nieten, Holzplanken, Eiskristalle, Vulkan-Basalt mit Lava-Rissen, Mondkrater & Cyber-Schaltkreise + atmosphärisches Licht & Wand-Schatten',
        '3D-Cel-Shading für alle Kämpfer: metallischer Rüstungs-Glanz, Gürtel-Details, plastisch schattierte Helme, mehrschichtige Energie-Schwerthiebe & leuchtender Kraftfeld-Block-Schild',
        'Neues edles Menü- & HUD-Design: feine Papier-/Stein-Mikrotextur, Frosted-Glass-Overlay, 3D-glänzende Lebens- & Energieleisten und taktile Buttons mit Lichtkante',
        'Kritischen 5-Sekunden-Event-Crash (Arena.findSurfaceBelow) & Nintendo-Stick-Kalibrierung behoben'
      ]
    },
    {
      version: 'v3.5',
      title: 'Umwelt-Events, Buffs, Debuffs & Arena-Items!',
      highlights: [
        '5 dynamische Umwelt-Events während des Kampfes: 🌬️ Sturmwind, 🪐 Schwerelosigkeit, ⚡ Energiesturm (3x Energie), 🔥 Meteor-Schauer & ❄️ Eissturm',
        '6 sammelbare Arena-Items mit Buffs & Debuffs: ❤️ +18 LP, ⚔️ Kraft (+35% Schaden), 💨 Tempo (+30% Speed & schneller Dash), 🛡️ Schild (-40% Schaden), ⚡ +45% Energie & ☠️ Fluch (Debuff für den Gegner: +30% Schaden & langsamer!)',
        'Alle aktiven Buffs & Debuffs erscheinen als klare Symbole über den Kämpfern (im Menü unter ⚡ EVENTS jederzeit an-/ausschaltbar)'
      ]
    },
    {
      version: 'v3.4',
      title: 'Nintendo-Controller Live-Tester & DirectInput-Fix',
      highlights: [
        'Live-Controller-Diagnose direkt im 🔴 Nintendo-Menü: zeigt sofort Name, Mapping & jede gedrückte Taste/Achse in Echtzeit an',
        'Erweiterte DirectInput-Erkennung für Nintendo Switch Pro Controller & Joy-Cons (inkl. Achsen 4/5 für Rechten Stick & webkitGetGamepads Fallback)'
      ]
    },
    {
      version: 'v3.3',
      title: 'Controller-Fix (Auto-Kalibrierung & Multi-Slot-Erkennung)',
      highlights: [
        'Automatische Achsen-Kalibrierung: Behebt das Problem, dass Controller mit ruhenden Trigger-/Stick-Achsen (-1.0) im Spiel blockiert wurden',
        'Alle Controller-Slots werden in 1P, Story & Online automatisch für Spieler 1 erkannt (auch wenn Windows virtuelle Gamepads auf Slot 0 legt!)',
        'Keine verschluckten Tastendrücke mehr bei Hitstop + Live-Aktivitätsanzeige im Controller-Menü'
      ]
    },
    {
      version: 'v3.2',
      title: 'K.O.-Drift behoben & Handy-Querformat (Landscape)',
      highlights: [
        'K.O.-Drift-Fix: Nach einem K.O. bremsen beide Kämpfer jetzt sauber ab, statt unkontrolliert über die Arena zu rutschen',
        'Neues Handy-Querformat-Layout (Landscape): Ultraschlankes 1-zeiliges HUD, maximale Spielfläche & ergonomische Touch-Buttons links/rechts + ⛶ Vollbild-Button!'
      ]
    },
    {
      version: 'v3.1',
      title: 'Story-Dialoge & Erfolge auf 10 Kapitel (OMEGA) angepasst',
      highlights: [
        'Alle Story-Dialoge (Prolog, Lyra, Chronos, Glacius & OMEGA) überarbeitet: OMEGA ist jetzt durchgängig der wahre Endboss der 10 Welten!',
        'Erfolge aktualisiert & erweitert (jetzt 18 Erfolge): Legende der Kanten (10 Kapitel / OMEGA), Zeitbezwinger (Chronos), Perfektionist (★★★) & Aufsteiger (Lv. 10)'
      ]
    },
    {
      version: 'v3.0',
      title: 'Level- & Rang-System, 4 neue Waffen & 10-Kapitel-Story',
      highlights: [
        'Klares Aufstiegs-System (Lv. 1–20, 7 Ränge von Anfänger bis Legende): Verdiene XP pro Sieg – jedes Level erhöht dauerhaft deinen Schaden (+2%), Max-LP (+2) & Energie-Aufbau (+1,5%) in 1P & Story + Level-Up-Münzbonus!',
        '4 neue Waffen mit völlig neuer Spielweise (jetzt 13 Waffen): Klingen-Bumerang (Rückflug-2x-Treffer), Frost-Stab (45% Eis-Slow), Sonnen-Chakram (prallt an Wänden ab!) & Plasma-Kanone (Rückstoß-Sprung & Hyper-Strahl)',
        'Story-Modus erweitert auf 10 Kapitel (neu: Frost-Fürst Glacius & Wahres Finale gegen Omega) inkl. 3-Sterne-Bewertung (★–★★★) pro Kapitel & Sieges-Epilog-Cutscene!'
      ]
    },
    {
      version: 'v2.12',
      title: 'Frei anpassbare Controller-Belegung',
      highlights: [
        'Alle Controller-Tasten (Nintendo & Xbox/PS) können jetzt per Klick direkt im Menü frei umbelegt werden – inkl. Rechter Stick & automatischem Speichern!',
        'Deine Wunsch-Belegung (ZR Block, R-Stick Schwer, R Dash, A Spezial, Y Leicht, B Sprung) ist als Nintendo-Standard hinterlegt + ↺ Standard-Reset'
      ]
    },
    {
      version: 'v2.11',
      title: 'Nintendo-Layout angepasst (Smash-Style)',
      highlights: [
        'Nintendo-Controller: ZR = Block/Parry · Rechter Stick = Schwerer Schlag · R = Dash · A = Spezial · Y = Leicht · B = Sprung'
      ]
    },
    {
      version: 'v2.10',
      title: 'Nintendo-Controller-Layout (Switch Pro & Joy-Con)',
      highlights: [
        'Eigenes 🔴 Nintendo-Layout unter STEUERUNG mit korrekter Switch-Tastenbelegung (Y Leicht, X Schwer, B Sprung, A/R Dash, L/ZL Block/Parry, ZR Spezial, + Start)',
        'Automatische Erkennung von Nintendo Switch Pro Controllern & Joy-Cons inkl. A-Bestätigen / B-Abbrechen in Menüs & Cutscenes'
      ]
    },
    {
      version: 'v2.9',
      title: 'Controller-Layout & Volle Gamepad-Unterstützung',
      highlights: [
        'Neues 🎮 Controller-Layout im Menü (Xbox, PlayStation & Bluetooth-Controller – auch am Handy!)',
        'Unterstützt bis zu 2 Controller gleichzeitig für 2P Lokal (oder 1 Controller + Tastatur)',
        'Konsolen-Belegung: Stick/Steuerkreuz Bewegen · A/✕ Sprung · X/☐ Leicht · Y/△ Schwer · B/○/RB Dash · LB/LT Block/Parry · RT Spezial · Start Pause/Start'
      ]
    },
    {
      version: 'v2.8',
      title: 'Vollbild-Handy-Menü & Responsive HUD',
      highlights: [
        'Alle Menüs (Start, Shop, Erfolge, Speicherstände, Updates) öffnen auf dem Handy jetzt im Vollbild & lassen sich flüssig scrollen – nichts wird mehr abgeschnitten!',
        'Aktions-Leiste (Kampf starten, Shop, Erfolge, Slots) bleibt unten immer erreichbar',
        'Neues 2-zeiliges Handy-HUD & platzsparende Touch-Buttons für schmale Displays'
      ]
    },
    {
      version: 'v2.7',
      title: 'Geheime Charakter-Waffen-Booster',
      highlights: [
        'Jeder der 5 Charaktere hat jetzt eine geheime Lieblingswaffe mit verstecktem Synergie-Booster!',
        'Finde selbst heraus, welche Charakter + Waffen-Kombis zusammenpassen – beim Entdecken gibt es ein geheimes Achievement (+75 🪙), einen goldenen Booster-Hinweis & eine goldene Aura im Kampf!'
      ]
    },
    {
      version: 'v2.6',
      title: '5 Spielbare Charaktere & 10 Achievements',
      highlights: [
        '5 einzigartige Charaktere mit eigenem Design & passiver Fähigkeit: KARMESIN (Konter-Meister), PHANTOM (Schattenschritt), TITAN (125 LP & Eisenhaut), VOLT (+40% Energie) & BLUTMOND (Combo-Lebensdurst)',
        '10 Achievements / Erfolge mit Münz-Belohnungen (+30 bis +300 🪙), Live-Toast-Popup & neuem 🏆 Erfolge-Menü'
      ]
    },
    {
      version: 'v2.5',
      title: 'Waffen-, Spieler- & Boss-Soundeffekte + Freeze-Fix',
      highlights: [
        'Jede Waffe hat jetzt eigene Schwung- & Treffer-Sounds (Katana, Hammer, Dolche, Peitsche, Laser-Bogen, Sense, Fäuste)',
        'Eigene Boss-Sounds (Vulkanus-Grollen, Astra-Finsternis-Akkord, Chronos-Uhrwerk-Gong) + Cutscene-Stimmen-Blips für dich & alle Gegner!',
        'Zusätzliche Spieler-Sounds: Landen, Doppelsprung, Sprungfelder, Lebensraub-Heilung & Münzen-Klingeln',
        'Start-Freeze aus v2.4 komplett behoben'
      ]
    },
    {
      version: 'v2.4',
      title: 'Animierte Story-Cutscenes & Custom-Boss-Arenen',
      highlights: [
        'Prolog-Cutscene & Kapitel-Cutscenes mit Kino-Balken & Dialogbox – du erfährst genau, wie du durch den Riss im Siegel der Kanten hierher gekommen bist!',
        '3 eigene Custom-Boss-Arenen für alle großen Story-Bosse: Magma-Thron (Vulkanus), Mond-Finsternis (Astra) & Zeit-Nexus mit lebendigem Uhrwerk (Endboss Chronos)'
      ]
    },
    {
      version: 'v2.3',
      title: '3 Speicherstände & Erweiterter 8-Kapitel Story-Modus',
      highlights: [
        '3 unabhängige Speicher-Slots (Slot 1–3) im neuen 💾 Speicherstände-Menü: Wechseln, Speichern & Löschen mit Vorschau (Münzen, Kapitel, Zeit)',
        'Story-Modus massiv erweitert auf 8 Kapitel quer durch alle Maps & Waffen (inkl. Vulkan, Mondbasis & Hyper-Arena Finale)',
        'Neue Story-Prologe, Sieges-Epiloge, Erstabschluss-Münzboni, freie Kapitel-Auswahl & Boss-Zorn-Phase ab Kapitel 6!'
      ]
    },
    {
      version: 'v2.2',
      title: 'Spielstand-Löschen-Button',
      highlights: [
        'Neuer 🗑️-Button im Menü (mit Sicherheitsabfrage), um Münzen, Shop-Käufe, Story-Fortschritt & Keybinds komplett zurückzusetzen'
      ]
    },
    {
      version: 'v2.1',
      title: '3 Neue Waffen, 3 Freischaltbare Maps & Rebalancing',
      highlights: [
        '3 brandneue Shop-Waffen: Laser-Bogen (750 🪙), Ketten-Peitsche (950 🪙) & legendäres Plasma-Großschwert (1.300 🪙)',
        '3 neue freischaltbare Premium-Maps im Shop: Vulkan (Lava-Grube!), Mondbasis (niedrige Schwerkraft!) & Hyper-Arena (+40% Energie!)',
        'Höhere Shop-Preise für alle bestehenden Waffen, Skins & Upgrades für längere Motivation'
      ]
    },
    {
      version: 'v2.0',
      title: 'Zero-Lag Online-Engine (Client-Prediction & TCP_NODELAY)',
      highlights: [
        'Sofortige lokale Reaktion am Handy (Client-Side Prediction): Dein eigener Kämpfer reagiert jetzt mit 0 ms Verzögerung auf jede Touch-Eingabe!',
        'Server-Optimierung (TCP_NODELAY) entfernt 40–200 ms TCP-Puffer-Verzögerung bei WebSockets',
        'Sofortiger Input-Versand direkt beim Antippen + 30 Hz Host-Sync mit weicher Korrektur'
      ]
    },
    {
      version: 'v1.9',
      title: 'Handy-Online-Fix, Smooth-Sync & Speicher-Knopf',
      highlights: [
        'Neuer 💾 Speicher-Knopf im HUD & Menü – speichert Münzen, Shop-Käufe, Story-Kapitel, Waffe & Keybinds sofort mit Bestätigung',
        'Online-Modus für Handys massiv verbessert: 80% weniger Datenverkehr (Input nur bei Änderung), flüssige Bewegungs-Interpolation & Banner-Sync (Runde/Fight/K.O.)',
        'Cache-Fix (?v=1.9) gegen eingefrorene Handy-Browser nach Updates'
      ]
    },
    {
      version: 'v1.8',
      title: 'Handy-Steuerung & Alle Browser',
      highlights: [
        'Vollständige Multi-Touch-Steuerung fürs Handy (Links/Rechts, Sprung, Block/Parry, Leicht, Schwer, Dash & Spezial – gleichzeitig bedienbar!)',
        'Touch-Steuerung erscheint automatisch auf Smartphones/Tablets oder per 📱-Button im HUD',
        'Volle Browser-Kompatibilität (iOS Safari, Android Chrome, Firefox, Edge) inkl. Canvas-Polyfill, dvh-Viewport & iOS-Audio-Unlock'
      ]
    },
    {
      version: 'v1.7',
      title: 'Online-Multiplayer & Einladungslink',
      highlights: [
        'Neuer Online-Modus: Erstelle einen Raum mit 4-stelligem Code oder schicke Freunden direkt den Einladungslink',
        'Echtzeit 1v1 über WebSockets – beide Spieler nutzen ihre eigenen Tasten am eigenen PC/Laptop',
        'Live-Ping-Anzeige & automatischer Raum-Beitritt über ?room=CODE Links'
      ]
    },
    {
      version: 'v1.6',
      title: 'Münzen-System & Shop',
      highlights: [
        'Verdiene Münzen für jeden Sieg – stärkere Bots (Leicht/Mittel/Schwer/Story) geben deutlich mehr Münzen',
        'Dominanz-Boni: Extra-Münzen für 2:0-Siege, hohe Rest-LP & Perfekte Runden',
        'Neuer Shop: Schalte 2 Spezialwaffen frei (Seelen-Sense mit Lebensraub & Titan-Fäuste mit +50% Energie/Supernova), 5 Kämpfer-Skins & permanente Upgrades'
      ]
    },
    {
      version: 'v1.5',
      title: 'Einzigartige Waffen-Mechaniken & Update-Log',
      highlights: [
        'Katana: Blutung (Schaden über Zeit) + Blitz-Iai-Durchstoß als Overdrive',
        'Hammer: Super-Armor beim schweren Schlag + Boden-Schockwellen in beide Richtungen + Meteor-Beben',
        'Dolche: Dreifachsprung, -35% Dash-Cooldown, 3er-Kunai-Fächer & Backstab-Teleport als Overdrive',
        'Speer: Sweetspot-Krit (+30% Schaden auf Spitzen-Distanz), Heranzieh-Speer & Lanzen-Vorstoß',
        'Neues Update-Log direkt im Spiel (immer sichtbar über den Versions-Button)'
      ]
    },
    {
      version: 'v1.4',
      title: '6 neue & überarbeitete Maps',
      highlights: [
        'Dojo, Plattformen, Brücke (Ring-Out Abgrund!), Schmiede (Sprungfelder), Gletscher (Glatteis) & Zitadelle (bewegliche Plattformen)',
        'Eigene Architektur-Hintergründe, Farbpaletten & Story-Einbindung'
      ]
    },
    {
      version: 'v1.3',
      title: '4 Waffen & Story-Modus',
      highlights: [
        '4 wählbare Waffen (Katana, Hammer, Dolche, Speer) mit eigener Grafik',
        '4-Kapitel Story-Kampagne gegen Vex, Orion, Bastion & Großmeister Chronos'
      ]
    },
    {
      version: 'v1.2',
      title: 'Freie Keybinds & Singleplayer-KI',
      highlights: [
        'Alle Tasten per Klick frei belegbar inkl. automatischem Speichern & Konfliktschutz',
        'Singleplayer-Modus (1P vs. KI) mit 3 Schwierigkeitsgraden (Leicht, Mittel, Schwer)'
      ]
    },
    {
      version: 'v1.1',
      title: 'Ergonomische Steuerung',
      highlights: [
        'Entzerrte Tastatur-Layouts (Mit Numpad & Laptop) für maximalen Abstand zwischen beiden Spielern'
      ]
    },
    {
      version: 'v1.0',
      title: 'EDGE DUEL Release',
      highlights: [
        'Minimalistisches 2D 1v1 Kampfspiel mit 3er-Combo, Schwerem Schlag, Dash (i-Frames), Block & Perfektem Parry'
      ]
    }
  ];

  ns.CURRENT_VERSION = CURRENT_VERSION;
  ns.CHANGELOG = CHANGELOG;
})(window.EdgeDuel);
