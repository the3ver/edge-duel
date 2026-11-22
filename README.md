# ⚔️ EDGE DUEL — Minimalist 2D 1v1 Fighter

👉 **Direkt im Browser spielen (PC & Handy):** **[https://the3ver.github.io/edge-duel/](https://the3ver.github.io/edge-duel/)**

---

**EDGE DUEL** ist ein schnelles, minimalistisches 2D-1v1-Kampfspiel für Browser und Smartphones – komplett ohne externe Frameworks in reinem HTML5 Canvas, JavaScript, CSS und prozeduraler Web-Audio-Synthese entwickelt.

## ✨ Features

- **4 Spielmodi:**
  - **2P Lokal:** Zu zweit an einer Tastatur (ergonomische Layouts *Mit Numpad* & *Laptop* + frei belegbare Keybinds).
  - **1P vs. KI:** Einzelspieler gegen reaktive Bots in 3 Schwierigkeitsgraden (*Leicht*, *Mittel*, *Schwer*).
  - **Story-Modus (8 Kapitel):** Kampagne mit animierten Kino-Cutscenes, Dialog-Stimmen, 3 exklusiven Custom-Boss-Arenen (*Magma-Thron*, *Mond-Finsternis*, *Zeit-Nexus*) und Phase-2-Boss-Zorn.
  - **Online-Multiplayer (1v1):** Echtzeit-Duelle über 4-stelligen Raum-Code oder 1-Klick-Einladungslink (`?room=CODE`) via WebRTC (PeerJS) bzw. lokalem WebSocket-Server.
- **5 spielbare Charaktere mit eigenen Fähigkeiten:**
  - **Karmesin** (*Konter-Meister*), **Phantom** (*Schattenschritt*), **Titan** (*Eisenhaut · 125 LP*), **Volt** (*Überladung · +40% Energie*) & **Blutmond** (*Lebensdurst*).
- **9 einzigartige Waffen:**
  - *Startwaffen:* **Katana** (Blutung & Blitz-Iai), **Hammer** (Super-Armor & Erdbeben), **Dolche** (3x-Sprung, Kunai-Fächer & Backstab-Teleport), **Speer** (Sweetspot-Krit & Harpune).
  - *Freischaltbar im Shop:* **Seelen-Sense** (Lebensraub), **Titan-Fäuste** (+50% Energie & Supernova), **Laser-Bogen** (Fern-Krit & Sonnenstrahl), **Ketten-Peitsche** (+45% Reichweite & Fessel), **Plasma-Großschwert** (Super-Armor + Blutung + Götter-Spalter).
- **🔮 Geheime Waffen-Booster:** Jeder Charakter hat eine versteckte Lieblingswaffe – wer die richtige Kombination entdeckt, schaltet ein geheimes Achievement und einen permanenten Synergie-Booster frei!
- **9 abwechslungsreiche Maps:** *Dojo*, *Plattformen*, *Brücke (Ring-Out-Abgrund)*, *Schmiede (Sprungfelder)*, *Gletscher (Glatteis)*, *Zitadelle (bewegliche Plattformen)* sowie im Shop freischaltbar: *Vulkan (Lava-Grube)*, *Mondbasis (niedrige Schwerkraft)* & *Hyper-Arena (+40% Energie)*.
- **Shop, 15 Achievements & 3 Speicherstände:** Verdiene Münzen durch Siege (mit Boni für starke Gegner, 2:0-Siege & hohe Rest-LP) und verwalte bis zu 3 unabhängige Speicher-Slots.
- **Handy & Tablet bereit:** Automatische Multi-Touch-Steuerung für Smartphones & Tablets in allen Browsern.

## 🎮 Steuerung (Standard: Mit Numpad)

| Aktion | Spieler 1 (Links) | Spieler 2 (Rechts) |
| :--- | :--- | :--- |
| **Bewegen** | `A` / `D` | `←` / `→` |
| **Springen (Doppelsprung)** | `W` | `↑` |
| **Block / Perfekter Parry** | `S` | `↓` |
| **Leichter Angriff (3er-Combo)** | `C` / `E` | `Num 1` / `Num 4` |
| **Schwerer Schlag (Guard Break)** | `V` / `F` | `Num 2` / `Num 5` |
| **Dash (mit i-Frames)** | `L-Shift` / `Space` | `Num 0` / `Num 3` |
| **Spezial (50% Welle / 100% Overdrive)** | `Q` / `X` | `Num Enter` / `Num 6` |

*(Alle Tasten können direkt im Spielmenü per Klick frei umbelegt werden.)*

## 🚀 Lokal starten

Du kannst die `index.html` direkt im Browser öffnen oder den optionalen lokalen Node.js-Server starten:

```bash
node server.js
```

Danach ist das Spiel unter `http://localhost:3000` erreichbar.
