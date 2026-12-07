import type {
  AnalysisResult,
  ComponentAssessment,
  ComponentDelta,
  ComparisonSummary,
} from '../types/prompt';

function formatComponentValue(component: ComponentAssessment): string {
  if (!component.applicable) {
    return 'Tidak diperlukan';
  }
  return `${component.score}/4`;
}

export function buildComparisonSummary(
  previous: AnalysisResult,
  current: AnalysisResult
): ComparisonSummary {
  const keys: Array<'task' | 'context' | 'references'> = ['task', 'context', 'references'];
  const changedComponents: ComponentDelta[] = [];

  for (const key of keys) {
    const prevComp = previous.components[key];
    const currComp = current.components[key];

    const sameApplicability = prevComp.applicable === currComp.applicable;
    const sameScore = prevComp.score === currComp.score;

    if (sameApplicability && sameScore) {
      continue;
    }

    let direction: 'up' | 'down' | 'changed' = 'changed';
    if (prevComp.applicable && currComp.applicable) {
      if (currComp.score > prevComp.score) {
        direction = 'up';
      } else if (currComp.score < prevComp.score) {
        direction = 'down';
      }
    }

    changedComponents.push({
      key,
      label: currComp.label,
      shortCode: currComp.shortCode,
      previousText: formatComponentValue(prevComp),
      currentText: formatComponentValue(currComp),
      direction,
    });
  }

  return {
    previousScore: previous.overallScore,
    currentScore: current.overallScore,
    scoreDiff: current.overallScore - previous.overallScore,
    changedComponents,
  };
}
