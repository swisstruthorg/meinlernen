import type { SafeObservabilityMetadata } from "@/src/features/observability/schema";

const FORBIDDEN_METADATA_KEYS = new Set([
  "nickname",
  "interests",
  "interest",
  "interestPreview",
  "rawInterests",
  "parentSessionKey",
  "sessionKey",
  "message",
  "stack",
]);

function isSafeValue(value: unknown): value is string | number | boolean | string[] | null | undefined {
  if (value === null || value === undefined) {
    return true;
  }

  if (["string", "number", "boolean"].includes(typeof value)) {
    return true;
  }

  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function redactObservabilityMetadata(metadata: Record<string, unknown> = {}): SafeObservabilityMetadata {
  return Object.fromEntries(
    Object.entries(metadata).filter(([key, value]) => !FORBIDDEN_METADATA_KEYS.has(key) && isSafeValue(value)),
  );
}

export function safeValidationMetadata(fieldErrors: Record<string, string[] | undefined>): SafeObservabilityMetadata {
  const invalidFields = Object.keys(fieldErrors).filter((field) => fieldErrors[field] && fieldErrors[field]?.length);

  return redactObservabilityMetadata({
    invalidFields,
    fieldErrorCount: invalidFields.length,
  });
}
