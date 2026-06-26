const FEISHU_BASE_URL = 'https://open.feishu.cn/open-apis';

export interface FeishuTokenResponse {
  code: number;
  msg: string;
  tenant_access_token: string;
  expire: number;
}

export async function getFeishuToken(
  appId: string,
  appSecret: string
): Promise<string> {
  const res = await fetch(`${FEISHU_BASE_URL}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: appId,
      app_secret: appSecret,
    }),
  });
  const data: FeishuTokenResponse = await res.json();
  if (data.code !== 0) {
    throw new Error(`Failed to get Feishu token: ${data.msg}`);
  }
  return data.tenant_access_token;
}

export interface BitableRecord {
  record_id: string;
  fields: Record<string, unknown>;
}

export interface BitableListResponse {
  code: number;
  msg: string;
  data: {
    total: number;
    page_num: number;
    page_size: number;
    has_more: boolean;
    items: BitableRecord[];
  };
}

export async function listAllRecords(
  token: string,
  appToken: string,
  tableId: string
): Promise<BitableRecord[]> {
  const allRecords: BitableRecord[] = [];
  let pageNum = 1;
  const pageSize = 500;
  let hasMore = true;

  while (hasMore) {
    const res = await fetch(
      `${FEISHU_BASE_URL}/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_num=${pageNum}&page_size=${pageSize}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    const data: BitableListResponse = await res.json();
    if (data.code !== 0) {
      throw new Error(`Failed to list records: ${data.msg}`);
    }
    allRecords.push(...data.data.items);
    hasMore = data.data.has_more;
    pageNum++;
  }

  return allRecords;
}

export async function createRecord(
  token: string,
  appToken: string,
  tableId: string,
  fields: Record<string, unknown>
): Promise<string> {
  const res = await fetch(
    `${FEISHU_BASE_URL}/bitable/v1/apps/${appToken}/tables/${tableId}/records`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    }
  );
  const data = await res.json();
  if (data.code !== 0) {
    throw new Error(`Failed to create record: ${data.msg}`);
  }
  return data.data.record_id;
}
