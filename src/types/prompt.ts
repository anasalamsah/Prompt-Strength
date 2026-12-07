export type ComponentKey = 'task' | 'context' | 'references';

export interface ComponentAssessment {
  key: ComponentKey;
  label: string;
  shortCode: 'T' | 'C' | 'R';
  weight: number;
  applicable: boolean;
  score: number; // 0..4 when applicable
  evidence: string; // verbatim quote from user prompt, or ""
  reason: string; // 1 concise sentence in Indonesian
}

export interface AnalysisResult {
  promptText: string;
  overallScore: number; // 0..100 integer
  detectedSummary: string;
  isReady: boolean;
  topImprovement: string;
  revisedPrompt: string;
  components: {
    task: ComponentAssessment;
    context: ComponentAssessment;
    references: ComponentAssessment;
  };
}

export interface ComponentDelta {
  key: ComponentKey;
  label: string;
  shortCode: 'T' | 'C' | 'R';
  previousText: string;
  currentText: string;
  direction: 'up' | 'down' | 'changed';
}

export interface ComparisonSummary {
  previousScore: number;
  currentScore: number;
  scoreDiff: number;
  changedComponents: ComponentDelta[];
}

export interface ExamplePrompt {
  id: string;
  shortTitle: string;
  text: string;
}
