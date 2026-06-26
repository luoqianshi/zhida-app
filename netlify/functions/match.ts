import type { Handler } from '@netlify/functions';

const FEISHU_BASE_URL = 'https://open.feishu.cn/open-apis';

async function getFeishuToken(): Promise<string> {
  const res = await fetch(`${FEISHU_BASE_URL}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: process.env.FEISHU_APP_ID,
      app_secret: process.env.FEISHU_APP_SECRET,
    }),
  });
  const data = await res.json();
  if (data.code !== 0) throw new Error(`Feishu auth failed: ${data.msg}`);
  return data.tenant_access_token;
}

interface BitableRecord {
  record_id: string;
  fields: Record<string, unknown>;
}

async function listAllRecords(token: string): Promise<BitableRecord[]> {
  const appToken = process.env.KNOWLEDGE_BASE_APP_TOKEN!;
  const tableId = process.env.KNOWLEDGE_BASE_TABLE_ID!;
  const allRecords: BitableRecord[] = [];
  let pageNum = 1;
  let hasMore = true;
  while (hasMore) {
    const res = await fetch(
      `${FEISHU_BASE_URL}/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_num=${pageNum}&page_size=500`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();
    if (data.code !== 0) throw new Error(`List failed: ${data.msg}`);
    allRecords.push(...data.data.items);
    hasMore = data.data.has_more;
    pageNum++;
  }
  return allRecords;
}

async function getEmbedding(text: string): Promise<number[]> {
  const res = await fetch(`${process.env.LLM_API_BASE_URL}/embeddings`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.LLM_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input: text, model: process.env.EMBEDDING_MODEL }),
  });
  const data = await res.json();
  return data.data[0].embedding;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dotProduct / denom;
}

export const handler: Handler = async (event) => {
  try {
    const { query, topK = 3 } = JSON.parse(event.body || '{}');
    if (!query) {
      return { statusCode: 400, body: JSON.stringify({ error: 'query is required' }) };
    }

    const token = await getFeishuToken();
    const records = await listAllRecords(token);
    const activeRecords = records.filter(
      (r) => r.fields['is_active'] !== false && r.fields['is_active'] !== 0
    );

    const queryVector = await getEmbedding(query);
    const threshold = parseFloat(process.env.SIMILARITY_THRESHOLD || '0.7');

    type ScoredResult = {
      id: string;
      question: string;
      answer: string;
      category?: string;
      confidence: number;
    };

    const results: ScoredResult[] = [];
    const batchSize = 20;

    for (let i = 0; i < activeRecords.length; i += batchSize) {
      const batch = activeRecords.slice(i, i + batchSize);
      const embeddings = await Promise.all(
        batch.map((r) => getEmbedding((r.fields['question'] as string) || ''))
      );
      for (let j = 0; j < batch.length; j++) {
        const confidence = cosineSimilarity(queryVector, embeddings[j]);
        results.push({
          id: batch[j].record_id,
          question: (batch[j].fields['question'] as string) || '',
          answer: (batch[j].fields['answer'] as string) || '',
          category: batch[j].fields['category'] as string | undefined,
          confidence,
        });
      }
    }

    results.sort((a, b) => b.confidence - a.confidence);
    const topResults = results.slice(0, topK);
    const bestMatch = topResults[0];
    const matched = bestMatch && bestMatch.confidence >= threshold;

    if (!matched) {
      try {
        await fetch(
          `${FEISHU_BASE_URL}/bitable/v1/apps/${process.env.KNOWLEDGE_BASE_APP_TOKEN}/tables/${process.env.PENDING_TABLE_ID}/records`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              fields: {
                question: query,
                status: '待处理',
                matched_question: bestMatch?.question || '',
                similarity_score: bestMatch?.confidence || 0,
                created_at: new Date().toISOString(),
              },
            }),
          }
        );
      } catch (writeError) {
        console.error('Failed to write pending question:', writeError);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        matched,
        answer: bestMatch?.answer || '',
        confidence: bestMatch?.confidence || 0,
        source: bestMatch ? { id: bestMatch.id, question: bestMatch.question } : null,
        alternatives: topResults.slice(1).map((r) => ({
          question: r.question,
          answer: r.answer,
          confidence: r.confidence,
        })),
      }),
    };
  } catch (error) {
    console.error('Match error:', error);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to match question' }) };
  }
};
