export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vector dimensions must match');
  }
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;
  return dotProduct / denominator;
}

export interface MatchResult {
  id: string;
  question: string;
  answer: string;
  category?: string;
  confidence: number;
}

export function findTopKMatches(
  queryVector: number[],
  knowledgeBase: { id: string; question: string; answer: string; category?: string; vector: number[] }[],
  topK: number
): MatchResult[] {
  const scored = knowledgeBase.map((item) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
    category: item.category,
    confidence: cosineSimilarity(queryVector, item.vector),
  }));

  scored.sort((a, b) => b.confidence - a.confidence);
  return scored.slice(0, topK);
}
