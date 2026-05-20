import { prisma } from "@/src/lib/prisma";

export type ObservabilityEventInput = {
  eventName: string;
  entityType: string;
  entityId: string;
  outcome: string;
  metadata?: Record<string, unknown>;
};

export async function recordObservabilityEvent({
  eventName,
  entityType,
  entityId,
  outcome,
  metadata,
}: ObservabilityEventInput) {
  await prisma.observabilityEvent.create({
    data: {
      eventName,
      entityType,
      entityId,
      outcome,
      metadata: JSON.stringify(metadata ?? {}),
    },
  });
}
