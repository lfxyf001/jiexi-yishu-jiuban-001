export interface PromptVariation {
  en: string;
  zh: string;
}

export interface PromptItem {
  variations: PromptVariation[];
}

export interface BilingualText {
  en: string;
  zh: string;
}

export interface AnalysisResult {
  ip: BilingualText;
  style: BilingualText;
  analysis: BilingualText;
  subject: BilingualText;
  technique: BilingualText;
  tips: BilingualText;
  prompts: PromptItem[];
  extraPrompts?: PromptItem[];
}
