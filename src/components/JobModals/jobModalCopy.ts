export const JOB_MODAL_COPY = {
  unpublish: {
    title: 'Ukončit vystavení',
    confirm: 'Ukončit vystavení',
  },
  prolong: {
    title: 'Prodloužit a znovu vystavit',
    description: 'Vyberte, kde se má nabídka znovu zobrazit nebo kde se má prodloužit.',
    confirm: 'Prodloužit',
    confirmExtend: 'Prodloužit',
    confirmRepublish: 'Znovuvystavit inzeráty',
    confirmBoth: 'Prodloužit a znovuvystavit',
    showAdditionalPlaces: 'Zobrazit další portály',
    hideAdditionalPlaces: 'Skrýt tyto portály',
  },
  prolongV2: {
    title: 'Prodloužit nebo znovuvystavit',
    description: 'Vyberte, kde se má nabídka znovu zobrazit nebo kde se má prodloužit.',
    confirm: 'Přejít na objednávku',
    creditAccountLabel: 'Konto kreditů',
    showHighlightedServices: 'Zobrazit podrobnosti',
    hideHighlightedServices: 'Skrýt podrobnosti',
    highlights: {
      jobstip: 'JobsTip',
      topovani: 'Topování',
      lokality: 'Lokality',
      logo: 'Logo',
      facebook: 'Zvýraznění na Facebooku',
    },
  },
  selectVisible: 'Označit vše',
  columns: {
    advertisementTitle: 'Název inzerátu',
    placeName: 'Název místa',
    publication: 'Vystavení',
    advertisedFrom: 'Inzerováno',
    status: 'Stav',
    newPeriod: 'Nové období',
    cost: 'Cena',
  },
  publish: {
    title: 'Zveřejnit inzerát',
    confirm: 'Zveřejnit',
  },
  boost: {
    title: 'Zvýraznit inzerát',
    confirm: 'Přejít k objednávce',
    card: {
      title: 'JOBSTIP zvýraznění',
      perex:
        'Inzerát bude 3 dny umístěný vždy na prvních pozicích v relevantních výsledcích hledání na Jobs.cz. Inzerát může mít až o 500 % vyšší návštěvnost a až o 400 % více reakcí.',
    },
  },
  top: {
    title: 'Topovat',
    confirm: 'Objednat',
    card: {
      title: 'Jednorázové topování (aktualizace) inzerátu na Jobs.cz',
      perex:
        'Váš inzerát vyskočí na horní pozici v příslušných výsledcích hledání na Jobs.cz. Na horní pozici pak zůstane, dokud nepřibudou novější inzeráty. Můžete tak získat až o 120 % shlédnutí víc.',
      price: '3 kredity',
    },
  },
  highlightPromo: {
    title: 'Získejte víc reakcí',
    later: 'Později',
    choices: {
      top: {
        title: 'Topovat inzerát',
        description:
          'Posune inzerát zpět na začátek výpisu v příslušné kategorii a lokalitě, kde zůstane, dokud ho neodsunou novější nebo topované nabídky konkurence.',
        confirm: 'Topovat inzerát',
      },
      highlight: {
        title: 'Zvýraznit inzerát',
        description:
          'Připne inzerát na vrchol výpisu a vizuálně ho odliší, takže získá typicky 3–5× více zobrazení a rychlejší první reakce.',
        confirm: 'Zvýraznit inzerát',
      },
    },
    tipsTitle: 'Nejdřív zkuste zdarma',
    tips: {
      editText: {
        title: 'Zkontrolujte text inzerátu',
        description: 'Srozumitelný popis a jasné požadavky přitahují víc lidí.',
        action: 'Upravit text',
      },
      fillSalary: {
        title: 'Zveřejněte mzdu',
        description: 'Inzerát zatím mzdu neobsahuje.',
        action: 'Doplnit mzdu',
      },
      compareSalary: {
        title: 'Ověřte, že je mzda konkurenceschopná',
        description: 'Porovnejte ji s podobnými pozicemi na trhu.',
        action: 'Porovnat',
      },
    },
  },
} as const
