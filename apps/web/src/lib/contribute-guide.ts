import { ARTIFACT_TYPES } from '@kihub/artifact-schema';
import { DISCOVERY_MARKERS } from '@kihub/discovery-core';
import { ARTIFACT_TYPE_LABELS, type ArtifactTypeValue } from '@/lib/registry-view';

/**
 * 021 — static content for the "Del verktøyene deres i KI Hub" guide (`/bidra`). Kept as pure
 * data, with no React or Payload, so `tests/unit/contribute-guide.test.ts` can run every example
 * through the REAL `validateManifest` / `validateAgentCard` (and, since 026, the `kihub.yaml`
 * example through `resolveDiscoveryConfig`). If the manifest schema ever changes, the guide's
 * examples fail CI before an external team copies an invalid one.
 */

/** Public raw URL of the generated JSON Schema (Altinn/kihub is a public repo). */
export const MANIFEST_SCHEMA_URL =
  'https://raw.githubusercontent.com/Altinn/kihub/main/packages/artifact-schema/schema/artifact.schema.json';

/** Human-readable field reference in the repo. */
export const MANIFEST_DOCS_URL =
  'https://github.com/Altinn/kihub/blob/main/packages/artifact-schema/docs/artifact-manifest.md';

export const A2A_URL = 'https://a2a-protocol.org/';

/** The type directory each artifact type lives under, mirroring discovery-core's DIR_FOR_TYPE. */
export const TYPE_DIRECTORIES: Record<ArtifactTypeValue, string> = {
  skill: 'skills',
  prompt: 'prompts',
  workflow: 'workflows',
  mcp: 'mcp',
  template: 'templates',
  policy: 'policies',
  playbook: 'playbooks',
  agent: 'agents',
};

const TYPE_DESCRIPTIONS: Record<ArtifactTypeValue, string> = {
  skill: 'En gjenbrukbar evne for en KI-assistent, for eksempel en SKILL.md for Claude eller Copilot.',
  prompt: 'En ferdig formulert prompt som løser én bestemt oppgave godt.',
  workflow: 'En flyt i flere steg, for eksempel en GitHub Actions-jobb som bruker KI.',
  mcp: 'En MCP-server som gir KI-assistenter tilgang til et verktøy eller en datakilde.',
  template: 'Et utgangspunkt å kopiere, for eksempel en mal for et nytt KI-prosjekt.',
  policy: 'En retningslinje for hvordan KI skal eller ikke skal brukes.',
  playbook: 'En steg-for-steg-oppskrift for en hel arbeidsprosess med KI.',
  agent: 'En selvstendig KI-agent. Kan ha et eget agentkort (agent-card.json).',
};

export interface GuideArtifactType {
  type: ArtifactTypeValue;
  label: string;
  directory: string;
  description: string;
}

/** All eight types, in schema order. Exhaustive by construction over ARTIFACT_TYPES. */
export const GUIDE_ARTIFACT_TYPES: GuideArtifactType[] = ARTIFACT_TYPES.map((type) => ({
  type,
  label: ARTIFACT_TYPE_LABELS[type],
  directory: TYPE_DIRECTORIES[type],
  description: TYPE_DESCRIPTIONS[type],
}));

export const EXAMPLE_REPO_TREE = `team-repo/
├── skills/
│   └── klarsprak-sjekk/
│       ├── artifact.yaml      ← påkrevd: beskriver artefakten
│       ├── README.md          ← anbefalt: vises på detaljsiden
│       └── SKILL.md           ← selve innholdet deres
└── agents/
    └── tilgangsveileder/
        ├── artifact.yaml      ← påkrevd
        ├── agent-card.json    ← valgfritt, kun for agenter
        └── README.md`;

/** 026 — optional root `kihub.yaml` for repositories that keep artifacts next to their code. */
export const EXAMPLE_KIHUB_CONFIG = `schemaVersion: 1
discovery:
  artifactRoots:
    - src
    - services/skjema
`;

export const EXAMPLE_NESTED_REPO_TREE = `team-repo/
├── kihub.yaml             ← sier hvor artefaktene ligger
├── src/skills/skjemahjelp/
│   └── artifact.yaml      ← source.path: src/skills/skjemahjelp
└── services/skjema/agents/innsendingshjelp/
    └── artifact.yaml      ← source.path: services/skjema/agents/innsendingshjelp`;

/**
 * 028 — a repository with its OWN folder layout. `kihub.yaml` says which folder holds which type of
 * artifact; nothing has to move. Tested against the real parser and matcher in
 * `tests/unit/contribute-guide.test.ts`: the `source.path:` annotations below are the folders KI Hub
 * must find, and the `ignoreres:` annotation is a manifest it must NOT find.
 */
export const EXAMPLE_KIHUB_DIRS_CONFIG = `schemaVersion: 1
discovery:
  artifactDirs:
    skill:
      - agents/_skills
`;

export const EXAMPLE_CUSTOM_LAYOUT_TREE = `team-repo/
├── kihub.yaml                    ← NY: sier hvor skillene ligger
└── agents/
    ├── home/                     ← står ikke i kihub.yaml, blir ikke lest
    └── _skills/                  ← oppført i kihub.yaml som skill
        ├── tekstredaktor/
        │   ├── SKILL.md          ← innholdet deres, ligger som før
        │   └── artifact.yaml     ← NY: source.path: agents/_skills/tekstredaktor
        ├── klarsprak-sjekk/
        │   ├── SKILL.md
        │   └── artifact.yaml     ← NY: source.path: agents/_skills/klarsprak-sjekk
        ├── fellesfiler/
        │   └── terminologi.md    ← ingen artifact.yaml, hoppes over
        └── gruppe/
            └── dyp/
                └── artifact.yaml ← ignoreres: agents/_skills/gruppe/dyp (ligger for dypt)`;

export const EXAMPLE_CUSTOM_LAYOUT_MANIFEST = `id: digdir.tekstredaktor
type: skill
name: Tekstredaktør
version: 1.0.0
description: Norsk tekstredaktør som gir klarspråk, fjerner KI-markører og ser etter anglisismer.
owner:
  team: Team Tekst
  contact: team-tekst@digdir.no
source:
  provider: github
  repository: Altinn/team-tekst
  path: agents/_skills/tekstredaktor
visibility: internal
lifecycle:
  status: experimental
`;

export const EXAMPLE_SKILL_MANIFEST = `# yaml-language-server: $schema=${MANIFEST_SCHEMA_URL}
id: digdir.klarsprak-sjekk
type: skill
name: Klarspråk-sjekk
version: 1.0.0
description: Går gjennom en tekst og foreslår klarere formuleringer etter Digdirs klarspråkråd.
owner:
  team: Team Tekst
  contact: team-tekst@digdir.no
source:
  provider: github
  repository: Altinn/team-tekst
  path: skills/klarsprak-sjekk
install:
  claude:
    marketplace: Altinn/team-tekst
    marketplaceName: tekst-skills
    plugin: klarsprak-sjekk
  apm:
    package: altinn/klarsprak-sjekk
tags:
  - klarsprak
  - tekst
visibility: internal
lifecycle:
  status: experimental
`;

export const EXAMPLE_MINIMAL_MANIFEST = `id: digdir.mote-referat
type: prompt
name: Møtereferat fra notater
version: 0.1.0
description: Gjør stikkordsnotater om til et ryddig møtereferat med beslutninger og oppgaver.
owner:
  team: Team Møte
  contact: team-mote@digdir.no
source:
  provider: github
  repository: Altinn/team-mote
  path: prompts/mote-referat
visibility: internal
lifecycle:
  status: draft
`;

export const EXAMPLE_AGENT_MANIFEST = `id: digdir.tilgangsveileder
type: agent
name: Tilgangsveileder
version: 1.2.0
description: Svarer på spørsmål om roller og tilganger i Altinn, med lenker til riktig dokumentasjon.
owner:
  team: Team Tilgang
  contact: team-tilgang@digdir.no
source:
  provider: github
  repository: Altinn/team-tilgang
  path: agents/tilgangsveileder
tags:
  - altinn
  - tilgang
  - support
visibility: internal
lifecycle:
  status: experimental
`;

export const EXAMPLE_AGENT_CARD = `{
  "name": "Tilgangsveileder",
  "description": "Hjelper saksbehandlere og utviklere å forstå roller og tilganger i Altinn.",
  "version": "1.2.0",
  "provider": {
    "organization": "Digdir – Team Tilgang",
    "url": "https://github.com/Altinn/team-tilgang"
  },
  "supportedInterfaces": [
    {
      "url": "https://tilgangsveileder.example.digdir.no/a2a",
      "protocol": "JSONRPC",
      "version": "1.0"
    }
  ],
  "capabilities": {
    "streaming": true,
    "pushNotifications": false
  },
  "defaultInputModes": ["text/plain"],
  "defaultOutputModes": ["text/plain", "text/markdown"],
  "skills": [
    {
      "id": "forklar-rolle",
      "name": "Forklar en rolle",
      "description": "Forklarer hva en Altinn-rolle gir tilgang til.",
      "tags": ["roller"],
      "examples": ["Hva kan en med rollen «Utfyller/innsender» gjøre?"]
    },
    {
      "id": "finn-tilgang",
      "name": "Finn riktig tilgang",
      "description": "Foreslår hvilken rolle eller tilgangspakke en bruker trenger.",
      "examples": ["Hvilken tilgang trenger jeg for å sende inn MVA-melding?"]
    }
  ]
}
`;

export const EXAMPLE_README = `# Klarspråk-sjekk

Går gjennom en tekst og foreslår klarere formuleringer etter Digdirs klarspråkråd.

## Når bør du bruke den?
- Før du publiserer tekst til innbyggere eller virksomheter
- Når et utkast føles tungt eller byråkratisk

## Slik bruker du den
1. Installer: i Claude, legg til markedsplassen \`Altinn/team-tekst\` og pluginen \`klarsprak-sjekk\`
2. Be assistenten: «Sjekk denne teksten for klarspråk»

## Begrensninger
Erstatter ikke en språkvask. Ikke lim inn taushetsbelagt informasjon.

## Kontakt
Team Tekst – team-tekst@digdir.no
`;

export const VALIDATE_COMMAND = `git clone https://github.com/Altinn/kihub.git
cd kihub && pnpm install
pnpm --filter @kihub/artifact-schema validate ../team-repo/skills/klarsprak-sjekk/artifact.yaml`;

export interface ManifestField {
  name: string;
  required: boolean;
  format: string;
  explanation: string;
}

export const MANIFEST_FIELDS: ManifestField[] = [
  {
    name: 'id',
    required: true,
    format: 'organisasjon.navn, med små bokstaver',
    explanation:
      'Artefaktens faste identitet, for eksempel digdir.klarsprak-sjekk. Endre den aldri, heller ikke hvis dere flytter repo. Historikken, med vurderinger og godkjenninger, henger på den.',
  },
  {
    name: 'type',
    required: true,
    format: GUIDE_ARTIFACT_TYPES.map((t) => t.type).join(' | '),
    explanation: 'Hva slags artefakt det er. Må stemme med mappen filen ligger i.',
  },
  { name: 'name', required: true, format: 'tekst', explanation: 'Navnet kollegaer ser i katalogen.' },
  {
    name: 'version',
    required: true,
    format: 'MAJOR.MINOR.PATCH',
    explanation:
      'For eksempel 1.0.0. Øk versjonen når dere endrer noe som brukerne merker. En godkjenning gjelder én bestemt versjon, så en ny versjon må godkjennes på nytt.',
  },
  {
    name: 'description',
    required: true,
    format: 'én setning',
    explanation: 'Vises på kortet i katalogen og søkes i. Skriv hva den gjør, ikke hvordan.',
  },
  { name: 'owner.team', required: true, format: 'tekst', explanation: 'Teamet som eier og vedlikeholder artefakten.' },
  {
    name: 'owner.contact',
    required: true,
    format: 'e-postadresse',
    explanation: 'Hvor kollegaer sender spørsmål. Bruk gjerne en teamadresse, ikke en person.',
  },
  { name: 'source.provider', required: true, format: 'github', explanation: 'Foreløpig støttes bare GitHub.' },
  {
    name: 'source.repository',
    required: true,
    format: 'eier/repo',
    explanation:
      'Repoet artefakten bor i, for eksempel Altinn/team-tekst. Må være det samme repoet som er koblet til KI Hub.',
  },
  {
    name: 'source.path',
    required: true,
    format: 'sti fra roten av repoet',
    explanation:
      'Hele stien til mappen artefakten ligger i, for eksempel skills/klarsprak-sjekk eller src/skills/skjemahjelp. Må stemme nøyaktig med mappen, uten ./ foran og uten / bak.',
  },
  {
    name: 'install.claude',
    required: false,
    format: 'marketplace, marketplaceName, plugin',
    explanation:
      'Ligger artefakten i en Claude-plugin-markedsplass, viser KI Hub stegene for Claude-appen og Claude Code først. marketplace er repoet med .claude-plugin/marketplace.json (eier/repo), marketplaceName er name i den filen, og plugin er navnet på pluginen der.',
  },
  {
    name: 'install.apm.package',
    required: false,
    format: 'pakke-id',
    explanation: 'Har dere en APM-pakke, viser KI Hub en ferdig «apm install»-kommando som kan kopieres, etter Claude-stegene.',
  },
  {
    name: 'tags',
    required: false,
    format: 'liste, små bokstaver med bindestrek',
    explanation: 'Stikkord som gjør artefakten lettere å finne, for eksempel klarsprak eller tilgang.',
  },
  {
    name: 'visibility',
    required: true,
    format: 'internal',
    explanation: 'Bruk internal. Verdiene public og restricted er reservert til senere.',
  },
  {
    name: 'lifecycle.status',
    required: true,
    format: 'draft | experimental | …',
    explanation:
      'Startstatusen dere foreslår. Etter første registrering er det godkjennerne i KI Hub som flytter statusen videre.',
  },
];

export interface LifecycleStage {
  status: string;
  label: string;
  who: string;
}

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  { status: 'draft', label: 'Utkast', who: 'Dere jobber fortsatt med den' },
  { status: 'experimental', label: 'Eksperimentell', who: 'Klar til å prøves av andre' },
  { status: 'in-review', label: 'Til vurdering', who: 'Dere ber om gjennomgang' },
  { status: 'approved', label: 'Godkjent', who: 'En godkjenner har sagt ja' },
  { status: 'recommended', label: 'Anbefalt', who: 'Standardvalget i Digdir' },
];

export interface CommonMistake {
  title: string;
  symptom: string;
  fix: string;
  /**
   * Fixed fragments of the (English) scan error this entry explains. Shown as code so a team can
   * recognise the message in the scan report; a unit test requires every whole-scan fragment that
   * discovery-core can produce to be quoted by some entry.
   */
  errors?: string[];
}

export const COMMON_MISTAKES: CommonMistake[] = [
  {
    title: 'Feil mappedybde',
    symptom: 'Artefakten dukker aldri opp, og ingen feilmelding vises.',
    fix: 'Uten kihub.yaml må filen ligge nøyaktig to nivåer under roten av repoet: agents/tilgangsveileder/artifact.yaml. agents/artifact.yaml blir ikke funnet. Har dere egne mapper med artifactDirs, må artifact.yaml ligge rett under mappen som er oppført for typen: med agents/_skills i kihub.yaml er agents/_skills/mitt-verktoy/artifact.yaml riktig, mens agents/_skills/gruppe/mitt-verktoy/artifact.yaml ikke blir funnet.',
  },
  {
    title: 'Mellomrom eller feil filnavn',
    symptom: 'Artefakten dukker aldri opp.',
    fix: 'Filen må hete nøyaktig artifact.yaml. Ikke artifact.yml, ikke Artifact.yaml, og ingen mellomrom på slutten.',
  },
  {
    title: 'type passer ikke med mappen',
    symptom: 'Manifestet blir avvist med en feil som type: type \'agent\' does not match the type \'skill\' configured for ….',
    fix: 'type i manifestet må være samme type som mappen gjelder for. Uten oppsett i kihub.yaml betyr det type: agent under agents/, type: skill under skills/ og så videre (se tabellen over typer). Med artifactDirs er det typen i listen som gjelder: ligger mappen under skill: i kihub.yaml, må manifestet ha type: skill.',
    errors: ['does not match the type'],
  },
  {
    title: 'source.path stemmer ikke med mappen',
    symptom: 'Manifestet blir avvist med en feil som source.path: … does not match discovered path ….',
    fix: 'Skriv hele stien fra roten av repoet, nøyaktig som mappen heter: src/skills/skjemahjelp eller agents/_skills/tekstredaktor, ikke skills/skjemahjelp, ./src/skills/skjemahjelp eller src/skills/skjemahjelp/. Flytter dere mappen, må source.path endres samtidig.',
    errors: ['does not match discovered path'],
  },
  {
    title: 'Feil repo i source.repository',
    symptom: 'Manifestet blir avvist med en feil som source.repository: … does not match discovery source ….',
    fix: 'Bruk eier/repo for repoet som er koblet til KI Hub. Har dere kopiert et manifest fra et annet repo, må dette feltet endres.',
  },
  {
    title: 'Feil i kihub.yaml',
    symptom: 'Ingenting i repoet blir oppdatert, verken nye eller endrede artefakter, fordi hele skanningen stopper.',
    fix: 'Filen kan bare ha schemaVersion: 1 og under discovery enten artifactRoots, artifactDirs eller begge. artifactRoots er en liste med mapper (src, services/skjema), og artifactDirs knytter en type til en liste med mapper: skill: [agents/_skills]. Skriv mappene uten / først eller sist, uten ./ og uten . som artifactDirs-mappe (bruk artifactRoots for roten). Hver type skal ha minst én mappe, hver mappe bare én gang, og til sammen er maks 32 mapper tillatt. Hver mappe må finnes på grenen KI Hub leser.',
    errors: [
      DISCOVERY_MARKERS.emptyDiscovery,
      DISCOVERY_MARKERS.notAList,
      DISCOVERY_MARKERS.unsafeDir,
      DISCOVERY_MARKERS.dotNotAllowed,
      DISCOVERY_MARKERS.duplicateDir,
      DISCOVERY_MARKERS.tooMany,
    ],
  },
  {
    title: 'Ukjent type i kihub.yaml',
    symptom: 'Skanningen stopper med en feil som artifactDirs: unknown type "skills" (valid: skill, prompt, …).',
    fix: 'Nøklene under artifactDirs er typenavnene i artifact.yaml, i entall: skill, prompt, workflow, mcp, template, policy, playbook og agent. Ikke skills eller agents, som er navnet på mappene i standardoppsettet. Feilmeldingen foreslår riktig navn.',
    errors: [DISCOVERY_MARKERS.unknownType],
  },
  {
    title: 'Mappen i kihub.yaml finnes ikke',
    symptom: 'Skanningen stopper med en feil som Configured artifact directory does not exist: ….',
    fix: 'Alle mapper i kihub.yaml må finnes på grenen KI Hub leser, og være mapper, ikke filer. Sjekk stavemåten og at grenen i KI Hub er den dere har pushet til. Slett mappen fra kihub.yaml hvis den ikke skal brukes lenger.',
    errors: [DISCOVERY_MARKERS.missingDir],
  },
  {
    title: 'Samme mappe er oppført for to typer',
    symptom: 'Skanningen stopper med en feil som \'agents/_skills\' is listed for both \'agent\' and \'skill\', eller … but the root layout reads it as ….',
    fix: 'En mappe kan bare gjelde for én type, og KI Hub velger aldri selv. Fjern den fra den ene typen. Bruker dere artifactRoots i tillegg, tolker KI Hub mapper som skills, agents og så videre under hver rot som den typen, så en mappe som heter skills kan ikke oppføres som agent.',
    errors: [DISCOVERY_MARKERS.twoTypes, DISCOVERY_MARKERS.rootClash],
  },
  {
    title: 'Artefaktmapper ligger inni hverandre',
    symptom: 'Skanningen stopper med en feil som Artifact folders overlap: … contains ….',
    fix: 'En artefaktmappe kan ikke ligge inni en annen artefaktmappe, for da ville fingeravtrykkene overlappe, og en endring i den indre ville gjort godkjenningen av den ytre utdatert. Flytt den ene, eller fjern en av mappene fra kihub.yaml.',
    errors: [DISCOVERY_MARKERS.nested],
  },
  {
    title: 'Ukjente eller feilstavede felt',
    symptom: 'Manifestet blir avvist med en feil som (root): Unrecognized key: "descripton".',
    fix: 'Skjemaet er strengt med vilje, slik at skrivefeil oppdages. Bruk bare feltene i tabellen.',
  },
  {
    title: 'id er endret',
    symptom: 'KI Hub tror det er en helt ny artefakt, og godkjenningen forsvinner fra den gamle.',
    fix: 'Behold id-en for alltid. Endre heller name, version og description.',
  },
  {
    title: 'Ugyldig agentkort',
    symptom: 'Agenten er registrert, men agentkortet vises ikke på detaljsiden.',
    fix: 'Kortet må være gyldig JSON med minst et «name»-felt. Største tillatte størrelse er 256 KB.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    question: 'Må koden eller innholdet vårt flyttes til KI Hub?',
    answer:
      'Nei. Alt blir liggende i deres eget repo, og dere eier det fortsatt. KI Hub leser bare metadata (artifact.yaml), README og eventuelt agentkortet, og lenker til kilden. Fra resten av filene i mappen lagres bare et fingeravtrykk, slik at KI Hub ser når innholdet endres.',
  },
  {
    question: 'Hvor lang tid tar det før endringer vises?',
    answer:
      'Med webhook skjer det i løpet av sekunder etter at dere har pushet. Uten webhook plukker den daglige skanningen opp endringene innen et døgn.',
  },
  {
    question: 'Kan vi ha flere artefakter i samme repo?',
    answer:
      'Ja. Hver mappe med en artifact.yaml blir én artefakt. Dere kan blande typer, for eksempel både skills/ og agents/.',
  },
  {
    question: 'Må vi flytte mapper?',
    answer:
      'Nei. Legg en kihub.yaml i roten av repoet og skriv hvilken mappe som inneholder hvilken type, for eksempel artifactDirs med skill: [agents/_skills] hvis skillene deres ligger der. Så legger dere en liten artifact.yaml i hver artefaktmappe, ved siden av innholdet (for eksempel SKILL.md). Ingenting flyttes, gis nytt navn eller kopieres.',
  },
  {
    question: 'Kan artefaktene ligge sammen med koden, for eksempel under src/?',
    answer:
      'Ja. Legg en kihub.yaml i roten av repoet. Med artifactRoots lister dere mapper som inneholder <typemappe>/<navn>/artifact.yaml, for eksempel src. Med artifactDirs peker dere rett på mappen for hver type, uansett hva den heter. KI Hub leter bare på stedene som står i filen, så ta med . under artifactRoots hvis dere også har artefakter i roten. Uten kihub.yaml leter KI Hub bare i roten.',
  },
  {
    question: 'Kan vi blande mapper og roter?',
    answer:
      'Ja. artifactRoots og artifactDirs kan stå i samme kihub.yaml. KI Hub leter bare på de stedene som er oppført, og finner hver artefakt én gang. Står bare artifactDirs i filen, leses ikke standardoppsettet i roten (skills/, agents/ og så videre).',
  },
  {
    question: 'Hvorfor finner ikke KI Hub mappen min?',
    answer:
      'Sjekk tre ting: at mappen er oppført i kihub.yaml for riktig type, at artifact.yaml ligger rett under den oppførte mappen (<mappe>/<navn>/artifact.yaml, ikke ett nivå dypere), og at filen heter nøyaktig artifact.yaml. KI Hub leter ikke i undermapper og bruker ikke jokertegn. Står noe feil i kihub.yaml, stopper hele skanningen, og feilen vises i skanningsrapporten.',
  },
  {
    question: 'Hva skjer med godkjenningen når vi endrer artefakten?',
    answer:
      'En godkjenning gjelder den versjonen og det innholdet som ble godkjent. Endrer dere version eller en hvilken som helst fil i artefaktmappen, viser KI Hub at godkjenningen gjelder en eldre versjon, og artefakten må vurderes og godkjennes på nytt før den vises som godkjent eller anbefalt igjen. Historikken beholdes.',
  },
  {
    question: 'Hva skjer hvis manifestet blir ugyldig etter at artefakten er registrert?',
    answer:
      'Artefakten blir stående i katalogen med den siste gyldige versjonen, og Team KITT ser feilen i skanningsrapporten. Den oppdateres igjen når manifestet er gyldig.',
  },
  {
    question: 'Hva skjer hvis vi sletter en artefakt fra repoet?',
    answer:
      'Ved neste skanning merkes den som inaktiv og forsvinner fra katalogen. Historikken beholdes, så den kommer tilbake med historikken sin hvis dere legger den inn igjen med samme id. Vil dere fjerne alle artefaktene i et repo på én gang, må Team KITT godkjenne det først. Det hindrer at en feil i oppsettet tømmer katalogen.',
  },
  {
    question: 'Kan repoet vårt være privat?',
    answer:
      'Ja. KI Hub leser repoet med et eget token som bare har lesetilgang. Innholdet vises bare for innloggede ansatte i Digdir.',
  },
  {
    question: 'Må vi ha et agentkort?',
    answer:
      'Nei, det er valgfritt. En agent registreres helt fint uten. Kortet gir kollegaer en mye rikere detaljside, med evner, eksempler og grensesnitt, så vi anbefaler det.',
  },
  {
    question: 'Hva bør IKKE ligge i en artefakt?',
    answer:
      'Hemmeligheter, API-nøkler, personopplysninger eller taushetsbelagt informasjon. README og agentkort vises for alle ansatte.',
  },
];

/** The checklist at the bottom of the page — one line per thing a team must have done. */
export const CHECKLIST: string[] = [
  'Mappen ligger under riktig typemappe, for eksempel skills/mitt-verktoy/, i roten eller under en mappe i kihub.yaml',
  'Har dere egne mapper: kihub.yaml oppfører mappen for riktig type under artifactDirs, og mappen finnes på grenen KI Hub leser',
  'Filen heter nøyaktig artifact.yaml',
  'id er unik, med små bokstaver, på formen organisasjon.navn',
  'type stemmer med mappen, eller med typen mappen er oppført for i kihub.yaml',
  'source.path er hele stien fra roten av repoet, nøyaktig som mappen heter',
  'source.repository er repoet som er koblet til KI Hub',
  'Alle påkrevde felt er fylt ut, og ingen ukjente felt er med',
  'README.md forklarer hva, når, hvordan og begrensninger',
  'Agenter: eventuelt agent-card.json ved siden av artifact.yaml',
  'Manifestet er validert lokalt eller i editoren',
  'Repoet er koblet til KI Hub (gjøres én gang per repo)',
];
