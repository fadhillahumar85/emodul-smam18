export type MediaKind = "local" | "youtube" | "gdrive" | "slides" | "external";

export interface MediaAsset {
  id: string;
  kind: MediaKind;
  title: string;
  url: string;
  caption?: string;
  sourceCredit?: string;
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

export interface SubjectEntry {
  slug: string;
  name: string;
  grade: string;
  gradeLabel: string;
  phase: string;
  status: "active" | "coming-soon";
  teacherSlugs: string[];
  description: string;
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
  id: string;
  myth: string;
  truth: string;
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

export interface LabConfig {
  type: LabType;
  title: string;
  description: string;
  observationHint?: string;
  ethicsNote?: string;
  params?: Record<string, string | number | boolean>;
}

export interface ConceptSection {
  id: string;
  title: string;
  summary: string;
  keyPoints?: string[];
  formulaNote?: string;
  sourceNote?: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  problem: string;
  given: string[];
  steps: string[];
  answer: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  difficulty?: "mudah" | "sedang" | "hots";
}

export interface ModuleData {
  id: string;
  subjectSlug: string;
  grade: string;
  semester: 1 | 2;
  order: number;
  status: "published" | "draft";
  title: string;
  subtitle: string;
  teacherSlugs: string[];
  referencePdf?: MediaAsset;
  ayat: ModuleAyat;
  objectives: string[];
  misconceptions: MisconceptionItem[];
  phenomena: PhenomenonItem[];
  labConfig: LabConfig;
  conceptSections: ConceptSection[];
  workedExamples: WorkedExample[];
  media: MediaAsset[];
  quiz: QuizQuestion[];
  actionTitle?: string;
  actionPrompt?: string;
  reflectionPrompts?: string[];
  googleFormUrl?: string;
  sourceCredit?: string;
}
