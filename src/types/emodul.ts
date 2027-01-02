export type MediaKind =
  | "local"
  | "self-hosted-video"
  | "self-hosted-pptx"
  | "self-hosted-pdf"
  | "external";

export interface MediaAsset {
  id?: string;
  kind: MediaKind | string;
  title: string;
  url?: string;
  videoPath?: string;
  pptxPath?: string;
  deckPdfPath?: string;
  pdfPath?: string;
  caption?: string;
  sourceCredit?: string;
}

export interface SelfHostedMediaConfig {
  videoPath?: string;
  videoUrl?: string;
  ebookUrl?: string;
  pptxPath?: string;
  deckPdfPath?: string;
  pdfPath?: string;
}

export interface SlideDeckItem {
  title: string;
  points: string[];
  highlight?: string;
}

export interface TeacherProfile {
  slug: string;
  name: string;
  email: string;
  role: string;
  motto: string;
  photoUrl?: string;
  initials: string;
}

export type SubjectGroup = "mipa" | "bahasa" | "ips" | "pai";

export interface SubjectEntry {
  slug: string;
  name: string;
  grade: string;
  gradeLabel: string;
  phase: string;
  status: "active" | "coming-soon";
  teacherSlugs: string[];
  description: string;
  coverImage?: string;
  group?: SubjectGroup;
  groupLabel?: string;
  iconKey?: string;
  theme?: string;
  pilotLabel?: string;
  phases?: string;
  availableGrades?: string[];
  grades?: string[];
  topics?: string[];
  roadmapNote?: string;
}

export type LabType =
  | "measurement-suite"
  | "energy-suite"
  | "greenhouse"
  | "case-checklist"
  | "none";

export interface ModuleAyat {
  ref: string;
  arabic?: string;
  translation: string;
  reflection: string;
}

export interface MisconceptionItem {
  id?: string;
  myth: string;
  truth?: string;
  fact?: string;
  explanation?: string;
}

export interface PhenomenonItem {
  id: string;
  label?: string;
  title: string;
  source?: string;
  date?: string;
  summary: string;
  promptQuestion: string;
  characterNote?: string;
  mediaId?: string;
}

export interface LabAnalysisQuestion {
  q: string;
  hint?: string;
}

export interface LabConfig {
  type: LabType;
  title: string;
  description?: string;
  instructions?: string[];
  analysisQuestions?: LabAnalysisQuestion[];
  observationHint?: string;
  ethicsNote?: string;
  params?: Record<string, string | number | boolean>;
}

export interface ConceptFormula {
  expr: string;
  note?: string;
}

export interface ConceptSection {
  id?: string;
  title?: string;
  heading?: string;
  summary?: string;
  bullets?: string[];
  keyPoints?: string[];
  formula?: ConceptFormula;
  formulaNote?: string;
  diagramId?: string;
  sourceNote?: string;
}

export interface WorkedExample {
  id?: string;
  title: string;
  problem: string;
  given?: string[];
  steps: string[];
  answer: string;
}

export type QuizQuestionType = "single" | "complex" | "matching" | "essay";

export interface MatchingPair {
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: string;
  type?: QuizQuestionType;
  question: string;
  options?: string[];
  answerIndex?: number;
  answerIndices?: number[];
  pairs?: MatchingPair[];
  rightOptions?: string[];
  rubric?: string;
  points?: number;
  explanation: string;
  difficulty?: "mudah" | "sedang" | "hots";
}

export type ObjectiveStatus = "cp-046-2025" | "pengayaan-fase-f";

export interface ObjectiveObject {
  code?: string;
  text: string;
  status?: ObjectiveStatus;
}

export type ObjectiveItem = string | ObjectiveObject;

export interface ModuleData {
  id: string;
  subjectSlug: string;
  grade: string;
  semester: 1 | 2;
  order: number;
  status: "published" | "draft";
  legacyHiddenFromCatalog?: boolean;
  title: string;
  subtitle: string;
  coverImage?: string;
  teacherSlugs: string[];
  referencePdf?: MediaAsset;
  ayat: ModuleAyat;
  objectives: ObjectiveItem[];
  misconceptions: MisconceptionItem[];
  phenomena: PhenomenonItem[];
  labConfig: LabConfig;
  conceptSections: ConceptSection[];
  workedExamples: WorkedExample[];
  slideDeck?: SlideDeckItem[];
  media: SelfHostedMediaConfig | MediaAsset[];
  quiz: QuizQuestion[];
  actionTitle?: string;
  actionPrompt?: string;
  reflectionPrompts?: string[];
  sourceCredit?: string;
}
