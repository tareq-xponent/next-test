export interface CreateCampaignInput {
  name: string;
  websiteUrl: string;
  targetUrl: string;
  targetKeyword: string;
  description?: string;
}

export interface NormalizedCampaignInput {
  name: string;
  websiteUrl: string;
  targetUrl: string;
  targetKeyword: string;
  description: string | null;
}

export interface Campaign {
  id: string;
  name: string;
  websiteUrl: string;
  targetUrl: string;
  targetKeyword: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CampaignFieldName = keyof CreateCampaignInput;
export type CampaignFieldErrors = Partial<Record<CampaignFieldName, string>>;

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    fieldErrors?: CampaignFieldErrors;
  };
}
