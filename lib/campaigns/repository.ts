import "server-only";

import { query } from "@/lib/db";
import type { Campaign, NormalizedCampaignInput } from "./types";

interface CampaignRow {
  id: string;
  name: string;
  website_url: string;
  target_url: string;
  target_keyword: string;
  description: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

const CAMPAIGN_SELECT_COLUMNS = `
  id,
  name,
  website_url,
  target_url,
  target_keyword,
  description,
  created_at,
  updated_at
`;

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapCampaignRow(row: CampaignRow): Campaign {
  return {
    id: row.id,
    name: row.name,
    websiteUrl: row.website_url,
    targetUrl: row.target_url,
    targetKeyword: row.target_keyword,
    description: row.description,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

/** Insert a validated campaign into PostgreSQL and return the created record. */
export async function createCampaign(
  input: NormalizedCampaignInput,
): Promise<Campaign> {
  const result = await query<CampaignRow>(
    `
      INSERT INTO campaigns (
        name,
        website_url,
        target_url,
        target_keyword,
        description
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING ${CAMPAIGN_SELECT_COLUMNS}
    `,
    [
      input.name,
      input.websiteUrl,
      input.targetUrl,
      input.targetKeyword,
      input.description,
    ],
  );

  return mapCampaignRow(result.rows[0]);
}

/** List campaigns ordered from newest to oldest. */
export async function listCampaigns(limit = 50): Promise<Campaign[]> {
  const safeLimit = Math.min(Math.max(1, Math.trunc(limit)), 100);
  const result = await query<CampaignRow>(
    `
      SELECT ${CAMPAIGN_SELECT_COLUMNS}
      FROM campaigns
      ORDER BY created_at DESC
      LIMIT $1
    `,
    [safeLimit],
  );

  return result.rows.map(mapCampaignRow);
}
