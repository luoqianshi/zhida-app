import type { Handler } from '@netlify/functions';

const FEISHU_BASE_URL = 'https://open.feishu.cn/open-apis';

interface FeishuTokenResponse {
  code: number;
  msg: string;
  tenant_access_token: string;
  expire: number;
}

interface BitableRecord {
  record_id: string;
  fields: Record<string, unknown>;
}

interface BitableListResponse {
  code: number;
  msg: string;
  data: {
    total: number;
    has_more: boolean;
    items: BitableRecord[];
  };
}

async function getFeishuToken(): Promise<string> {
  const res = await fetch(`${FEISHU_BASE_URL}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: process.env.FEISHU_APP_ID,
      app_secret: process.env.FEISHU_APP_SECRET,
    }),
  });
  const data: FeishuTokenResponse = await res.json();
  if (data.code !== 0) throw new Error(`Feishu auth failed: ${data.msg}`);
  return data.tenant_access_token;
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
    const data: BitableListResponse = await res.json();
    if (data.code !== 0) throw new Error(`List records failed: ${data.msg}`);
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

export const handler: Handler = async () => {
  try {
    const token = await getFeishuToken();
    const records = await listAllRecords(token);

    const activeRecords = records.filter(
      (r) => r.fields['is_active'] !== false && r.fields['is_active'] !== 0
    );

    const questions = await Promise.all(
      activeRecords.map(async (r) => {
        const question = (r.fields['question'] as string) || '';
        const answer = (r.fields['answer'] as string) || '';
        const category = r.fields['category'] as string | undefined;
        const vector = await getEmbedding(question);
        return { id: r.record_id, question, answer, category, vector };
      })
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ questions }),
    };
  } catch (error) {
    console.error('Knowledge base fetch error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch knowledge base' }),
    };
  }
};
