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

export const handler: Handler = async (event) => {
  try {
    const { question, context } = JSON.parse(event.body || '{}');
    if (!question) {
      return { statusCode: 400, body: JSON.stringify({ error: 'question is required' }) };
    }

    const token = await getFeishuToken();
    const res = await fetch(
      `${FEISHU_BASE_URL}/bitable/v1/apps/${process.env.KNOWLEDGE_BASE_APP_TOKEN}/tables/${process.env.PENDING_TABLE_ID}/records`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fields: {
            question,
            user_context: context || '',
            status: '待处理',
            created_at: new Date().toISOString(),
          },
        }),
      }
    );

    const data = await res.json();
    if (data.code !== 0) {
      throw new Error(`Failed to create record: ${data.msg}`);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, id: data.data.record_id }),
    };
  } catch (error) {
    console.error('Submit error:', error);
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed to submit question' }) };
  }
};
