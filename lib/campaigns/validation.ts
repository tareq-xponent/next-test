import type {
  CampaignFieldErrors,
  CreateCampaignInput,
  NormalizedCampaignInput,
} from "./types";

export const CAMPAIGN_LIMITS = {
  nameMaxLength: 120,
  targetKeywordMaxLength: 120,
  urlMaxLength: 2048,
  descriptionMaxLength: 2000,
} as const;

export const CAMPAIGN_REQUIRED_FIELDS: Array<{
  name: "name" | "websiteUrl" | "targetUrl" | "targetKeyword";
  label: string;
  type: "text" | "url";
  placeholder: string;
  maxLength: number;
}> = [
  {
    name: "name",
    label: "Campaign Name",
    type: "text",
    placeholder: "e.g., Spring SEO Launch",
    maxLength: CAMPAIGN_LIMITS.nameMaxLength,
  },
  {
    name: "websiteUrl",
    label: "Website URL",
    type: "url",
    placeholder: "https://example.com",
    maxLength: CAMPAIGN_LIMITS.urlMaxLength,
  },
  {
    name: "targetUrl",
    label: "Target URL",
    type: "url",
    placeholder: "https://example.com/landing-page",
    maxLength: CAMPAIGN_LIMITS.urlMaxLength,
  },
  {
    name: "targetKeyword",
    label: "Target Keyword",
    type: "text",
    placeholder: "e.g., project management software",
    maxLength: CAMPAIGN_LIMITS.targetKeywordMaxLength,
  },
];

/** Check whether a string is a valid http(s) URL. */
export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export type CampaignValidationResult =
  | { success: true; data: NormalizedCampaignInput }
  | { success: false; errors: CampaignFieldErrors };

/** Validate and normalize raw campaign input on both client and server. */
export function validateCampaignInput(
  rawInput: unknown,
): CampaignValidationResult {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return {
      success: false,
      errors: {
        name: "Invalid campaign payload.",
      },
    };
  }

  const record = rawInput as Record<string, unknown>;
  const errors: CampaignFieldErrors = {};

  const readString = (key: keyof CreateCampaignInput): string => {
    const value = record[key];
    return typeof value === "string" ? value.trim() : "";
  };

  for (const field of CAMPAIGN_REQUIRED_FIELDS) {
    const rawValue = record[field.name];
    if (rawValue !== undefined && typeof rawValue !== "string") {
      errors[field.name] = `${field.label} must be a text value.`;
      continue;
    }

    const trimmed = readString(field.name);
    if (!trimmed) {
      errors[field.name] = `${field.label} is required.`;
    } else if (trimmed.length > field.maxLength) {
      errors[field.name] =
        `${field.label} must be ${field.maxLength} characters or fewer.`;
    } else if (field.type === "url" && !isValidHttpUrl(trimmed)) {
      errors[field.name] =
        `Please enter a valid ${field.label} starting with http:// or https://.`;
    }
  }

  const rawDescription = record.description;
  if (
    rawDescription !== undefined &&
    rawDescription !== null &&
    typeof rawDescription !== "string"
  ) {
    errors.description = "Description must be a text value.";
  } else {
    const trimmedDescription = readString("description");
    if (trimmedDescription.length > CAMPAIGN_LIMITS.descriptionMaxLength) {
      errors.description = `Description must be ${CAMPAIGN_LIMITS.descriptionMaxLength} characters or fewer.`;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  const normalizedDescription = readString("description");

  return {
    success: true,
    data: {
      name: readString("name"),
      websiteUrl: readString("websiteUrl"),
      targetUrl: readString("targetUrl"),
      targetKeyword: readString("targetKeyword"),
      description: normalizedDescription || null,
    },
  };
}
