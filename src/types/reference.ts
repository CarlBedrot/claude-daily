export type ConceptGroup = "extend" | "work" | "scale";

export type Concept = {
  id: string;
  name: string;
  group: ConceptGroup;
  tagline: string;
  description: string;
  use_when: string;
  where: string[];
  example: string;
  try?: string;
  doc_url: string;
};

export type Command = {
  name: string;
  args?: string;
  category: string;
  description: string;
  skill?: boolean;
};

export type Shortcut = {
  keys: string;
  action: string;
  note?: string;
  group: string;
};

export type Guide = {
  verified_at: string;
  source: string;
  install: { platform: string; command: string }[];
  concepts: Concept[];
  commands: Command[];
  prefixes: { key: string; action: string; note: string }[];
  shortcuts: Shortcut[];
  cli: { command: string; description: string }[];
  permission_modes: { mode: string; runs: string; best_for: string }[];
};

export type Model = {
  id: string;
  name: string;
  family: "fable" | "opus" | "sonnet" | "haiku";
  alias: string;
  tagline: string;
  pick_when: string;
  input_price: string;
  output_price: string;
  context: string;
  max_output: string;
  latency: string;
  default_effort: string;
  thinking: string;
  fast_mode?: string;
  doc_url: string;
};

export type ModelsData = {
  verified_at: string;
  source: string;
  pricing_note: string;
  models: Model[];
  earlier: { name: string; id: string; context: string; price: string }[];
  aliases: { alias: string; behavior: string }[];
  alias_note: string;
  alias_doc_url: string;
  switching: { how: string; when: string }[];
  effort: { level: string; use: string }[];
  effort_note: string;
  fast_mode_note: string;
  fast_mode_doc_url: string;
};

export type ResourceLink = {
  title: string;
  url: string;
  description: string;
  featured?: boolean;
};

export type LinksData = {
  verified_at: string;
  groups: { id: string; title: string; links: ResourceLink[] }[];
};

export type HubResultKind =
  | "concept"
  | "command"
  | "shortcut"
  | "cli"
  | "model"
  | "link"
  | "tip";

export type HubResult = {
  kind: HubResultKind;
  title: string;
  description: string;
  href: string;
  external?: boolean;
};
