window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const STORY_CHAPTERS = [
    {
      chapter: 1,
      title: 'KAPITEL 1 · DER STURZ INS DOJO',
      stage: 'dojo',
      firstClearBonus: 40,
      story: 'Ein Riss im Siegel der Kanten hat dich in das vergessene Dojo geschleudert. Nur ein Weg führt zurück nach oben.',
      victoryQuote: '„Stark… das Siegel hat dich also nicht zufällig hierher gebracht.“',
      cutscene: [
        {
          scene: 'PROLOG · DAS ZERBROCHENE SIEGEL',
          speaker: 'ERZÄHLER',
          color: '#eab308',
          p1X: 180,
          p2X: 980,
          text: 'Einst hielt das „Siegel der Kanten“ zehn Welten im Gleichgewicht – bis der rätselhafte OMEGA es zerschlug und alle neun Wächter unter seinen Bann zwang.'
        },
        {
          scene: 'PROLOG · ANKUNFT IM DOJO',
          speaker: 'KARMESIN (DU)',
          color: '#e63946',
          p1X: 310,
          p2X: 920,
          text: 'Wo… bin ich? Der Riss hat mich direkt in das untere Dojo geworfen. Wenn ich nach Hause will, muss ich alle Wächter besiegen und bis zu OMEGA in der Hyper-Arena durchbrechen!'
        },
        {
          scene: 'KAPITEL 1 · KONFRONTATION',
          speaker: 'VEX · SCHATTENLÄUFER',
          color: '#059669',
          p1X: 310,
          p2X: 780,
          text: 'Ein Fremder aus dem Riss? Niemand verlässt dieses Dojo ohne meine Erlaubnis. Zeig mir, ob deine Klinge überhaupt mithalten kann!'
        }
      ],
      rival: {
        name: 'VEX',
        subtitle: 'Klingenmeister des Dojos',
        weapon: 'daggers',
        color: '#059669',
        darkColor: '#047857',
        difficulty: 'easy',
        maxHp: 95,
        bossRage: false
      },
      quote: '„Niemand verlässt das Dojo ohne meine Erlaubnis.“'
    },
    {
      chapter: 2,
      title: 'KAPITEL 2 · ÜBER DEN DÄCHERN',
      stage: 'skyline',
      firstClearBonus: 55,
      story: 'Hinter dem Dojo-Tor steigst du auf die hohen Plattform-Türme. Orion blockiert den einzigen Übergang zur Schmiede.',
      victoryQuote: '„Du hast meine Reichweite geknackt… weiter vorn glüht bereits die Schmiede.“',
      cutscene: [
        {
          scene: 'KAPITEL 2 · DER AUFSTIEG',
          speaker: 'ERZÄHLER',
          color: '#eab308',
          p1X: 240,
          p2X: 840,
          text: 'Du kletterst über die vergessenen Türme dem goldenen Leuchten am Horizont entgegen – doch ein langer Speer versperrt den Weg.'
        },
        {
          scene: 'KAPITEL 2 · TURMWÄCHTER',
          speaker: 'ORION · TURMWÄCHTER',
          color: '#2563eb',
          p1X: 310,
          p2X: 790,
          text: 'Vex ist gefallen? Dann bist du der Eindringling aus dem Riss. Auf diesen Plattformen kommt niemand an meinem Speer vorbei!'
        }
      ],
      rival: {
        name: 'ORION',
        subtitle: 'Wächter der oberen Plattformen',
        weapon: 'spear',
        color: '#2563eb',
        darkColor: '#1b49b5',
        difficulty: 'easy',
        maxHp: 105,
        bossRage: false
      },
      quote: '„Auf diesen Ebenen regiert mein Speer.“'
    },
    {
      chapter: 3,
      title: 'KAPITEL 3 · DIE GLÜHENDE SCHMIEDE',
      stage: 'foundry',
      firstClearBonus: 70,
      story: 'Jenseits der Türme liegt Bastions Schmiede – hier wurden die Waffen der Wächter geschmiedet.',
      victoryQuote: '„Mein Hammer wurde besiegt… nimm den Weg durch den Gletscher!“',
      cutscene: [
        {
          scene: 'KAPITEL 3 · HERZ DER SCHMIEDE',
          speaker: 'BASTION · EISENBRECHER',
          color: '#d97706',
          p1X: 300,
          p2X: 800,
          text: 'Willkommen in meiner Schmiede, Wanderer! Chronos gab mir diesen Kriegshammer – und dein Schild wird hier wie Glas zerbrechen!'
        },
        {
          scene: 'KAPITEL 3 · ANTWORT',
          speaker: 'KARMESIN (DU)',
          color: '#e63946',
          p1X: 330,
          p2X: 790,
          text: 'Dann weiche ich aus und kontere! Mach den Weg zum Gletscher frei!'
        }
      ],
      rival: {
        name: 'BASTION',
        subtitle: 'Champion der glühenden Schmiede',
        weapon: 'hammer',
        color: '#d97706',
        darkColor: '#b45309',
        difficulty: 'medium',
        maxHp: 115,
        bossRage: false
      },
      quote: '„Dein Schild ist nur dünnes Glas!“'
    },
    {
      chapter: 4,
      title: 'KAPITEL 4 · DAS EWIGE EIS',
      stage: 'glacier',
      firstClearBonus: 85,
      story: 'Hinter den Schmiede-Toren fällt die Temperatur schlagartig. Auf dem spiegelglatten Gletscher lauert Nyx.',
      victoryQuote: '„Selbst auf dem Eis verlierst du nie den Halt… die Brücke wartet.“',
      cutscene: [
        {
          scene: 'KAPITEL 4 · FROSTIGE STILLE',
          speaker: 'NYX · SEELENSAMMLERIN',
          color: '#0891b2',
          p1X: 300,
          p2X: 810,
          text: 'Wie leise es hier oben ist… Auf meinem Eis rutscht jeder Kämpfer aus – und meine Sense nimmt sich jeden Tropfen Energie.'
        }
      ],
      rival: {
        name: 'NYX',
        subtitle: 'Schatten des ewigen Eises',
        weapon: 'scythe',
        color: '#0891b2',
        darkColor: '#0e7490',
        difficulty: 'medium',
        maxHp: 120,
        bossRage: false
      },
      quote: '„Jeder Treffer meiner Sense nährt mich.“'
    },
    {
      chapter: 5,
      title: 'KAPITEL 5 · ÜBER DEM ABGRUND',
      stage: 'bridge',
      firstClearBonus: 100,
      story: 'Die einzige Verbindung zu den drei Boss-Heiligtümern ist die alte Hängebrücke – bewacht von Lyra.',
      victoryQuote: '„Du hast die Brücke überquert… ab jetzt warten die drei großen Bosse!“',
      cutscene: [
        {
          scene: 'KAPITEL 5 · DIE BRÜCKE',
          speaker: 'LYRA · SCHARFSCHÜTZIN',
          color: '#ec4899',
          p1X: 310,
          p2X: 820,
          text: 'Hinter mir beginnen die großen Boss-Prüfungen: Vulkanus, Astra, Chronos, Glacius – und ganz oben wartet OMEGA selbst. Weiter kommst du nicht!'
        }
      ],
      rival: {
        name: 'LYRA',
        subtitle: 'Jägerin der Abgrund-Brücke',
        weapon: 'bow',
        color: '#ec4899',
        darkColor: '#be185d',
        difficulty: 'medium',
        maxHp: 115,
        bossRage: false
      },
      quote: '„Ein Laserpfeil genügt für den Abgrund.“'
    },
    {
      chapter: 6,
      title: 'BOSS 1 · MAGMA-THRON (VULKANUS)',
      stage: 'boss_caldera',
      firstClearBonus: 140,
      story: 'Du betrittst die erste Custom-Boss-Arena: Vulkanus’ obsidianen Magma-Thron über einer brodelnden Lava-Grube.',
      victoryQuote: '„Das Feuer erlischt… nimm den Aufwind hinauf zur Mond-Finsternis!“',
      cutscene: [
        {
          scene: 'BOSS-ARENA · MAGMA-THRON',
          speaker: 'ERZÄHLER',
          color: '#f97316',
          p1X: 250,
          p2X: 830,
          text: 'Die Luft flimmert vor Hitze. Mitten in dieser eigens geschaffenen Boss-Arena klafft eine tiefe Lava-Grube.'
        },
        {
          scene: 'BOSS 1 · VULKANUS ERWACHT',
          speaker: 'VULKANUS · LAVA-TITAN',
          color: '#ea580c',
          p1X: 310,
          p2X: 790,
          text: 'Endlich ein würdiger Gegner! Wenn meine Lebenspunkte unter die Hälfte fallen, entfessle ich meinen BOSS-ZORN!'
        }
      ],
      rival: {
        name: 'VULKANUS',
        subtitle: 'Herrscher des Magma-Throns',
        weapon: 'gauntlets',
        color: '#ea580c',
        darkColor: '#c2410c',
        difficulty: 'hard',
        maxHp: 130,
        bossRage: true
      },
      quote: '„In meinem Magma-Thron brennt alles!“'
    },
    {
      chapter: 7,
      title: 'BOSS 2 · MOND-FINSTERNIS (ASTRA)',
      stage: 'boss_eclipse',
      firstClearBonus: 175,
      story: 'Ein Portal trägt dich hoch über die Wolken – in Astras schwebende Finsternis-Arena mit niedriger Schwerkraft.',
      victoryQuote: '„Die Finsternis lichtet sich… das Tor zum Zeit-Nexus steht dir offen.“',
      cutscene: [
        {
          scene: 'BOSS-ARENA · MOND-FINSTERNIS',
          speaker: 'ASTRA · MOND-JÄGERIN',
          color: '#818cf8',
          p1X: 310,
          p2X: 790,
          text: 'Willkommen in meiner Mond-Finsternis. Hier gibt es kaum Schwerkraft – und meine Ketten-Peitsche beherrscht den gesamten Himmel!'
        }
      ],
      rival: {
        name: 'ASTRA',
        subtitle: 'Kommandantin der Finsternis',
        weapon: 'whip',
        color: '#6366f1',
        darkColor: '#4338ca',
        difficulty: 'hard',
        maxHp: 135,
        bossRage: true
      },
      quote: '„Im Schatten der Finsternis entkommst du mir nicht!“'
    },
    {
      chapter: 8,
      title: 'BOSS 3 · DER ZEIT-NEXUS (CHRONOS)',
      stage: 'boss_nexus',
      firstClearBonus: 210,
      story: 'Im Zentrum des Zeit-Nexus dreht sich das goldene Uhrwerk. Chronos ist jedoch nur der Hüter vor den letzten beiden Toren.',
      victoryQuote: '„Du hast die Zeit selbst bezwungen… doch ich war nicht der wahre Drahtzieher. Hinter dem ewigen Eis wartet GLACIUS – und dahinter OMEGA!“',
      cutscene: [
        {
          scene: 'BOSS-ARENA · DER ZEIT-NEXUS',
          speaker: 'ERZÄHLER',
          color: '#eab308',
          p1X: 250,
          p2X: 830,
          text: 'Hinter dir liegen sieben Welten. Vor dir dreht sich das goldene Uhrwerk des Zeit-Nexus – doch die wahre Macht hinter dem Riss liegt noch höher.'
        },
        {
          scene: 'BOSS 3 · CHRONOS',
          speaker: 'CHRONOS · HÜTER DER ZEIT',
          color: '#7c3aed',
          p1X: 310,
          p2X: 780,
          text: 'Du glaubst, ich hätte das Siegel zerbrochen? Nein – OMEGA zwang selbst mich in die Knie! Beweise erst mir, dass du stark genug für die letzten beiden Bosse bist!'
        },
        {
          scene: 'ZEIT-NEXUS · ANTWORT',
          speaker: 'KARMESIN (DU)',
          color: '#e63946',
          p1X: 340,
          p2X: 770,
          text: 'Dann zeig mir deine Klinge, Chronos – ich hole mir den Weg zu OMEGA!'
        }
      ],
      rival: {
        name: 'CHRONOS',
        subtitle: 'Hüter des Zeit-Nexus',
        weapon: 'greatsword',
        color: '#7c3aed',
        darkColor: '#6d28d9',
        difficulty: 'hard',
        maxHp: 150,
        bossRage: true
      },
      quote: '„OMEGA zwang selbst mich in die Knie – bestehe erst meine Prüfung!“'
    },
    {
      chapter: 9,
      title: 'BOSS 4 · DER FROST-FÜRST (GLACIUS)',
      stage: 'glacier',
      firstClearBonus: 250,
      story: 'Jenseits des Zeit-Nexus bewacht der uralte Frost-Fürst Glacius das letzte Tor zur Hyper-Arena.',
      victoryQuote: '„Selbst ewiges Eis schmilzt vor deiner Stärke… das Tor zur Hyper-Arena ist offen. Besiege OMEGA!“',
      cutscene: [
        {
          scene: 'BOSS 4 · TOR ZUR HYPER-ARENA',
          speaker: 'GLACIUS · FROST-FÜRST',
          color: '#38bdf8',
          p1X: 300,
          p2X: 800,
          text: 'Chronos hat dich vorbeigelassen? Niemand tritt ungefroren vor OMEGA – mein Frost-Stab friert jede deiner Bewegungen ein!'
        }
      ],
      rival: {
        name: 'GLACIUS',
        subtitle: 'Fürst des ewigen Frosts',
        weapon: 'froststaff',
        color: '#0284c7',
        darkColor: '#0369a1',
        difficulty: 'hard',
        maxHp: 155,
        bossRage: true
      },
      quote: '„Niemand tritt ungefroren vor OMEGA!“'
    },
    {
      chapter: 10,
      title: 'ENDBOSS · DIE HYPER-ARENA (OMEGA)',
      stage: 'hyper',
      firstClearBonus: 400,
      story: 'Im goldenen Zentrum der Hyper-Arena wartet der wahre Drahtzieher des Risses: OMEGA mit der Plasma-Kanone.',
      victoryQuote: '„Unfassbar… das Siegel der zehn Welten ist geheilt. Du bist wahrlich eine LEGENDE der Kanten!“',
      cutscene: [
        {
          scene: 'FINALE · DIE HYPER-ARENA',
          speaker: 'ERZÄHLER',
          color: '#eab308',
          p1X: 250,
          p2X: 830,
          text: 'Neun Wächter sind gefallen. Im pulsierenden Licht der Hyper-Arena steht endlich der wahre Schöpfer des Risses vor dir.'
        },
        {
          scene: 'ENDBOSS · OMEGA',
          speaker: 'OMEGA · HERRSCHER DER KANTEN',
          color: '#eab308',
          p1X: 310,
          p2X: 790,
          text: 'Ich habe das Siegel zerschlagen und dich durch den Riss gerufen, um den perfekten Krieger zu finden. Jetzt entscheidet sich alles gegen meine Plasma-Kanone!'
        },
        {
          scene: 'FINALE · LETZTER SCHWUR',
          speaker: 'KARMESIN (DU)',
          color: '#e63946',
          p1X: 340,
          p2X: 770,
          text: 'Für alle zehn Welten – dein Bann endet heute, OMEGA!'
        }
      ],
      rival: {
        name: 'OMEGA',
        subtitle: 'Ultimativer Champion der Hyper-Arena',
        weapon: 'railgun',
        color: '#ca8a04',
        darkColor: '#a16207',
        difficulty: 'hard',
        maxHp: 170,
        bossRage: true
      },
      quote: '„Ich bin das Echo aller deiner Kämpfe – zeig alles!“'
    }
  ];

  ns.STORY_CHAPTERS = STORY_CHAPTERS;
})(window.EdgeDuel);
