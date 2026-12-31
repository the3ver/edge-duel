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
          text: 'Einst hielt das „Siegel der Kanten“ acht Welten im Gleichgewicht – bis Großmeister CHRONOS es zerschlug und alle sieben Wächter unter seinen Bann zwang.'
        },
        {
          scene: 'PROLOG · ANKUNFT IM DOJO',
          speaker: 'KARMESIN (DU)',
          color: '#e63946',
          p1X: 310,
          p2X: 920,
          text: 'Wo… bin ich? Der Riss hat mich direkt in das untere Dojo geworfen. Wenn ich nach Hause will, muss ich bis zu Chronos’ Zeit-Nexus durchbrechen!'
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
          text: 'Hinter mir beginnen die drei Boss-Heiligtümer: Magma-Thron, Mond-Finsternis und Chronos’ Zeit-Nexus. Weiter kommst du nicht!'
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
      title: 'ENDBOSS · DER ZEIT-NEXUS (CHRONOS)',
      stage: 'boss_nexus',
      firstClearBonus: 280,
      story: 'Im Zentrum aller acht Welten dreht sich das gigantische Uhrwerk des Zeit-Nexus. Hier wartet Chronos.',
      victoryQuote: '„Das Siegel der Kanten ist geheilt. Du hast die Zeit selbst bezwungen!“',
      cutscene: [
        {
          scene: 'FINALE · DER ZEIT-NEXUS',
          speaker: 'ERZÄHLER',
          color: '#eab308',
          p1X: 250,
          p2X: 830,
          text: 'Hinter dir liegen sieben Welten. Vor dir dreht sich das goldene Uhrwerk des Zeit-Nexus – der Ursprung des Risses, der dich herbrachte.'
        },
        {
          scene: 'ENDBOSS · CHRONOS',
          speaker: 'CHRONOS · GROSSMEISTER',
          color: '#7c3aed',
          p1X: 310,
          p2X: 780,
          text: 'Ich habe dich durch den Riss gerufen, Karmesin – um jemanden zu finden, der stark genug für das Plasma-Großschwert ist. Zeig mir deine wahre Stärke!'
        },
        {
          scene: 'FINALE · LETZTER SCHWUR',
          speaker: 'KARMESIN (DU)',
          color: '#e63946',
          p1X: 340,
          p2X: 770,
          text: 'Für alle sieben Welten – ich stelle das Siegel wieder her. Los geht’s!'
        }
      ],
      rival: {
        name: 'CHRONOS',
        subtitle: 'Großmeister des Zeit-Nexus',
        weapon: 'greatsword',
        color: '#7c3aed',
        darkColor: '#6d28d9',
        difficulty: 'hard',
        maxHp: 150,
        bossRage: true
      },
      quote: '„Ich habe dich durch den Riss gerufen – zeig deine wahre Stärke!“'
    },
    {
      chapter: 9,
      title: 'KAPITEL 9 · DER FROST-FÜRST (BONUS-BOSS)',
      stage: 'glacier',
      firstClearBonus: 220,
      story: 'Nach Chronos’ Fall erwacht im tiefsten Eis ein vergessener Wächter mit dem uralten Frost-Stab.',
      victoryQuote: '„Selbst ewiges Eis schmilzt vor deinem Rang… nur noch OMEGA steht über dir.“',
      cutscene: [
        {
          scene: 'BONUS-KAPITEL · EWIGER FROST',
          speaker: 'GLACIUS · FROST-FÜRST',
          color: '#38bdf8',
          p1X: 300,
          p2X: 800,
          text: 'Du hast Chronos bezwungen? Beeindruckend – doch mein Frost-Stab friert jede Bewegung ein!'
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
      quote: '„Mein Frost-Stab friert jede Bewegung ein!“'
    },
    {
      chapter: 10,
      title: 'WAHRES FINALE · OMEGA (LEGENDE)',
      stage: 'hyper',
      firstClearBonus: 400,
      story: 'In der Hyper-Arena wartet dein ultimatives Spiegelbild OMEGA – bewaffnet mit der Plasma-Kanone.',
      victoryQuote: '„Unfassbar… du bist wahrlich eine LEGENDE der Kanten!“',
      cutscene: [
        {
          scene: 'WAHRES FINALE · DIE HYPER-ARENA',
          speaker: 'OMEGA · SPIEGELBILD',
          color: '#eab308',
          p1X: 310,
          p2X: 790,
          text: 'Ich bin das Echo aller Kämpfe, die du je geführt hast. Wenn du mich mit meiner Plasma-Kanone besiegst, gehört dir der Thron für immer!'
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
