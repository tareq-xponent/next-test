import { NextResponse } from "next/server";

import { createCampaign, listCampaigns } from "@/lib/campaigns/repository";
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  Campaign,
  CampaignFieldErrors,
} from "@/lib/campaigns/types";
import { validateCampaignInput } from "@/lib/campaigns/validation";

function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors?: CampaignFieldErrors,
) {
  const payload: ApiErrorResponse = {
    error: {
      code,
      message,
      ...(fieldErrors ? { fieldErrors } : {}),
    },
  };

  return NextResponse.json(payload, { status });
}

export async function GET() {
  try {
    const campaigns = await listCampaigns();
    const payload: ApiSuccessResponse<Campaign[]> = { data: campaigns };

    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("Failed to list campaigns:", error);
    return errorResponse(
      500,
      "INTERNAL_ERROR",
      "Unable to load campaigns right now. Please try again later.",
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(
      400,
      "INVALID_JSON",
      "Request body must be valid JSON.",
    );
  }

  const validation = validateCampaignInput(body);
  if (!validation.success) {
    return errorResponse(
      422,
      "VALIDATION_ERROR",
      "Please fix the highlighted fields.",
      validation.errors,
    );
  }

  try {
    const campaign = await createCampaign(validation.data);
    const payload: ApiSuccessResponse<Campaign> = { data: campaign };

    return NextResponse.json(payload, { status: 201 });
  } catch (error) {
    console.error("Failed to create campaign:", error);
    return errorResponse(
      500,
      "INTERNAL_ERROR",
      "Unable to create campaign right now. Please try again later.",
    );
  }
}
