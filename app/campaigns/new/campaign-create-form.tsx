"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";

import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  Campaign,
  CampaignFieldErrors,
  CampaignFieldName,
  CreateCampaignInput,
} from "@/lib/campaigns/types";
import {
  CAMPAIGN_LIMITS,
  CAMPAIGN_REQUIRED_FIELDS,
  validateCampaignInput,
} from "@/lib/campaigns/validation";

type CampaignFormValues = Required<CreateCampaignInput>;

const INITIAL_VALUES: CampaignFormValues = {
  name: "",
  websiteUrl: "",
  targetUrl: "",
  targetKeyword: "",
  description: "",
};

export default function CampaignCreateForm() {
  const [values, setValues] = useState<CampaignFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<CampaignFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdCampaign, setCreatedCampaign] = useState<Campaign | null>(null);

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    const fieldName = name as CampaignFieldName;

    setValues((prev) => ({ ...prev, [fieldName]: value }));

    if (errors[fieldName]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }

    if (submitError) {
      setSubmitError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateCampaignInput(values);
    if (!validation.success) {
      setErrors(validation.errors);
      setSubmitError(null);
      setCreatedCampaign(null);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setCreatedCampaign(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...validation.data,
          description: validation.data.description ?? "",
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | ApiSuccessResponse<Campaign>
        | ApiErrorResponse
        | null;

      if (!response.ok) {
        if (payload && "error" in payload) {
          if (payload.error.fieldErrors) {
            setErrors(payload.error.fieldErrors);
          }
          setSubmitError(payload.error.message);
        } else {
          setSubmitError("Failed to create campaign. Please try again.");
        }
        return;
      }

      if (!payload || !("data" in payload)) {
        setSubmitError("Unexpected response from server.");
        return;
      }

      setCreatedCampaign(payload.data);
      setValues(INITIAL_VALUES);
    } catch {
      setSubmitError(
        "Network error while creating campaign. Please check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function inputClassName(hasError: boolean): string {
    return [
      "w-full rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
      "bg-white text-zinc-900 placeholder:text-zinc-400",
      "dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500",
      "disabled:cursor-not-allowed disabled:opacity-60",
      "focus:outline-none focus:ring-2",
      hasError
        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
        : "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/10 dark:border-zinc-700 dark:focus:border-zinc-300 dark:focus:ring-zinc-300/20",
    ].join(" ");
  }

  return (
    <div className="space-y-6">
      {createdCampaign && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-100"
        >
          <p className="font-semibold">Campaign created successfully!</p>
          <dl className="mt-2 space-y-1 text-emerald-800 dark:text-emerald-200">
            <div>
              <dt className="inline font-medium">ID: </dt>
              <dd className="inline font-mono text-xs">{createdCampaign.id}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Name: </dt>
              <dd className="inline">{createdCampaign.name}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Website URL: </dt>
              <dd className="inline break-all">{createdCampaign.websiteUrl}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Target URL: </dt>
              <dd className="inline break-all">{createdCampaign.targetUrl}</dd>
            </div>
            <div>
              <dt className="inline font-medium">Target Keyword: </dt>
              <dd className="inline">{createdCampaign.targetKeyword}</dd>
            </div>
            {createdCampaign.description && (
              <div>
                <dt className="inline font-medium">Description: </dt>
                <dd className="inline">{createdCampaign.description}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {CAMPAIGN_REQUIRED_FIELDS.map((field) => {
          const errorMessage = errors[field.name];
          const errorId = `${field.name}-error`;

          return (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
              >
                {field.label} <span className="text-red-500">*</span>
              </label>
              <input
                id={field.name}
                name={field.name}
                type={field.type}
                required
                maxLength={field.maxLength}
                disabled={isSubmitting}
                value={values[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={errorMessage ? errorId : undefined}
                className={inputClassName(Boolean(errorMessage))}
              />
              {errorMessage && (
                <p
                  id={errorId}
                  className="mt-1.5 text-xs text-red-600 dark:text-red-400"
                >
                  {errorMessage}
                </p>
              )}
            </div>
          );
        })}

        <div>
          <label
            htmlFor="description"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Description{" "}
            <span className="font-normal text-zinc-400">(optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={CAMPAIGN_LIMITS.descriptionMaxLength}
            disabled={isSubmitting}
            value={values.description}
            onChange={handleChange}
            placeholder="Add any notes or goals for this campaign..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "description-error" : undefined
            }
            className={inputClassName(Boolean(errors.description))}
          />
          {errors.description && (
            <p
              id="description-error"
              className="mt-1.5 text-xs text-red-600 dark:text-red-400"
            >
              {errors.description}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full cursor-pointer rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:focus:ring-zinc-100/20"
        >
          {isSubmitting ? "Creating Campaign..." : "Create Campaign"}
        </button>
      </form>
    </div>
  );
}
