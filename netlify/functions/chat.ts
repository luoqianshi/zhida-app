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

async function listActiveRecords(token: string) {
  const appToken = process.env.KNOWLEDGE_BASE_APP_TOKEN!;
  const tableId = process.env.KNOWLEDGE_BASE_TABLE_ID!;
  const allRecords: { record_id: string; fields: Record<string, unknown> }[] = [];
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
  return allRecords.filter(
    (r) => r.fields['is_active'] !== false && r.fields['is_active'] !== 0
  );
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
  let dot = 0, nA = 0, nB = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; nA += a[i] * a[i]; nB += b[i] * b[i]; }
  const d = Math.sqrt(nA) * Math.sqrt(nB);
  return d === 0 ? 0 : dot / d;
}

async function callLLM(systemPrompt: string, userMessage: string): Promise<string> {
  const res = await fetch(`${process.env.LLM_API_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.LLM_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 512,
      temperature: 0.3,
    }),
  });
  const data = await res.json();
  return data.choices[0].message.content;
}

export const handler: Handler = async (event) => {
  try {
    const { messages } = JSON.parse(event.body || '{}');
    const lastUserMessage = messages.filter((m: { role: string }) => m.role === 'user').pop();
    if (!lastUserMessage) {
      return { statusCode: 400, body: JSON.stringify({ error: 'No user message found' }) };
    }

    const query = lastUserMessage.content;
    const threshold = parseFloat(process.env.SIMILARITY_THRESHOLD || '0.7');

    const token = await getFeishuToken();
    const records = await listActiveRecords(token);
    const queryVector = await getEmbedding(query);

    let bestMatch: { question: string; answer: string; confidence: number; id: string } | null = null;

    const batchSize = 20;
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize);
      const embeddings = await Promise.all(
        batch.map((r) => getEmbedding((r.fields['question'] as string) || ''))
      );
      for (let j = 0; j < batch.length; j++) {
        const confidence = cosineSimilarity(queryVector, embeddings[j]);
        if (!bestMatch || confidence > bestMatch.confidence) {
          bestMatch = {
            id: batch[j].record_id,
            question: (batch[j].fields['question'] as string) || '',
            answer: (batch[j].fields['answer'] as string) || '',
            confidence,
          };
        }
      }
    }

    if (bestMatch && bestMatch.confidence >= threshold) {
      try {
        const systemPrompt = `你是企业知识库助手。请基于以下知识库信息回答用户问题。
只使用提供的信息，不要编造内容。如果信息不足以完整回答，诚实地说明。
回答要简洁、专业。

知识库信息：
问题：${bestMatch.question}
答案：${bestMatch.answer}`;

        const reply = await callLLM(systemPrompt, query);
        return {
          statusCode: 200,
          body: JSON.stringify({
            reply,
            source: { question: bestMatch.question, answer: bestMatch.answer },
            confidence: bestMatch.confidence,
            isNotFound: false,
          }),
        };
      } catch (llmError) {
        console.error('LLM failed, returning raw answer:', llmError);
        return {
          statusCode: 200,
          body: JSON.stringify({
            reply: bestMatch.answer,
            source: { question: bestMatch.question, answer: bestMatch.answer },
            confidence: bestMatch.confidence,
            isNotFound: false,
            degraded: true,
          }),
        };
      }
    }

    // Unmatched: write to pending table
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

    return {
      statusCode: 200,
      body: JSON.stringify({
        reply: '抱歉，这个问题我暂时还不知道，已经记录下来，稍后会有同事为你解答。',
        confidence: bestMatch?.confidence || 0,
        isNotFound: true,
      }),
    };
  } catch (error) {
    console.error('Chat error:', error);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to process chat request' }) };
  }
};
