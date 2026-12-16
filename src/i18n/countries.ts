// Pays reconnus avec leur indicatif, regroupés par continent. Noms via Intl selon la langue.
const DIAL =
  "AF93,AL355,DZ213,AD376,AO244,AG1268,AR54,AM374,AU61,AT43,AZ994,BS1242,BH973,BD880,BB1246,BY375,BE32,BZ501,BJ229,BT975,BO591,BA387,BW267,BR55,BN673,BG359,BF226,BI257,CV238,KH855,CM237,CA1,CF236,TD235,CL56,CN86,CO57,KM269,CG242,CD243,CR506,CI225,HR385,CU53,CY357,CZ420,DK45,DJ253,DM1767,DO1809,EC593,EG20,SV503,GQ240,ER291,EE372,SZ268,ET251,FJ679,FI358,FR33,GA241,GM220,GE995,DE49,GH233,GR30,GD1473,GT502,GN224,GW245,GY592,HT509,HN504,HU36,IS354,IN91,ID62,IR98,IQ964,IE353,IL972,IT39,JM1876,JP81,JO962,KZ7,KE254,KI686,KP850,KR82,KW965,KG996,LA856,LV371,LB961,LS266,LR231,LY218,LI423,LT370,LU352,MG261,MW265,MY60,MV960,ML223,MT356,MH692,MR222,MU230,MX52,FM691,MD373,MC377,MN976,ME382,MA212,MZ258,MM95,NA264,NR674,NP977,NL31,NZ64,NI505,NE227,NG234,MK389,NO47,OM968,PK92,PW680,PS970,PA507,PG675,PY595,PE51,PH63,PL48,PT351,QA974,RO40,RU7,RW250,KN1869,LC1758,VC1784,WS685,SM378,ST239,SA966,SN221,RS381,SC248,SL232,SG65,SK421,SI386,SB677,SO252,ZA27,SS211,ES34,LK94,SD249,SR597,SE46,CH41,SY963,TJ992,TZ255,TH66,TL670,TG228,TO676,TT1868,TN216,TR90,TM993,TV688,UG256,UA380,AE971,GB44,US1,UY598,UZ998,VU678,VA39,VE58,VN84,YE967,ZM260,ZW263," +
  "TW886,XK383,GL299,FO298,EH212,PR1787";

// Codes ISO par continent
const CONT_CODES: [string, string][] = [
  ["af", "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MA MU MR MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW EH"],
  ["eu", "AL AD AT BY BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT MD MC ME NL MK NO PL PT RO RU SM RS SK SI ES SE CH UA GB VA XK FO"],
  ["as", "AF AM AZ BH BD BT BN KH CN GE IN ID IR IQ IL JP JO KZ KW KG LA LB MY MV MN MM NP KP OM PK PS PH QA SA SG KR LK SY TW TJ TH TL TR TM AE UZ VN YE"],
  ["am", "US CA MX GT BZ SV HN NI CR PA CU JM HT DO BS BB TT DM LC VC GD AG KN AR BO BR CL CO EC GY PY PE SR UY VE GL PR"],
  ["oc", "AU NZ PG FJ SB VU WS TO KI NR FM MH PW TV"],
];

const LABELS: Record<string, Record<string, string>> = {
  fr: { af: "Afrique", eu: "Europe", as: "Asie", am: "Amériques", oc: "Océanie", other: "Autres" },
  en: { af: "Africa", eu: "Europe", as: "Asia", am: "Americas", oc: "Oceania", other: "Other" },
  ar: { af: "أفريقيا", eu: "أوروبا", as: "آسيا", am: "الأمريكتان", oc: "أوقيانوسيا", other: "أخرى" },
  es: { af: "África", eu: "Europa", as: "Asia", am: "América", oc: "Oceanía", other: "Otros" },
};

const ORDER = ["af", "eu", "as", "am", "oc", "other"];

export type Country = { code: string; dial: string; name: string; flag: string; continent: string };
export type Group = { key: string; label: string; items: Country[] };

const flag = (code: string) =>
  String.fromCodePoint(...code.split("").map((c) => 127397 + c.charCodeAt(0)));

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function countryGroups(locale: string): Group[] {
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const cont = new Map<string, string>();
  for (const [k, codes] of CONT_CODES) for (const c of codes.split(" ")) cont.set(c, k);
  const lab = LABELS[locale] ?? LABELS.fr;

  const all: Country[] = DIAL.split(",").map((item) => {
    const code = item.slice(0, 2);
    return {
      code,
      dial: "+" + item.slice(2),
      name: names.of(code) ?? code,
      flag: flag(code),
      continent: cont.get(code) ?? "other",
    };
  });

  return ORDER.map((k) => ({
    key: k,
    label: lab[k],
    items: all
      .filter((c) => c.continent === k)
      .sort((a, b) => a.name.localeCompare(b.name, locale)),
  })).filter((g) => g.items.length > 0);
}

export function countriesFor(locale: string): Country[] {
  return countryGroups(locale).flatMap((g) => g.items);
}

// Filtre les groupes par nom, code pays ou indicatif
export function searchGroups(groups: Group[], q: string): Group[] {
  const n = norm(q);
  if (!n) return groups;
  const digits = n.replace("+", "");
  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (c) =>
          norm(c.name).includes(n) ||
          norm(c.code).includes(n) ||
          (digits !== "" && c.dial.replace("+", "").startsWith(digits))
      ),
    }))
    .filter((g) => g.items.length > 0);
}
