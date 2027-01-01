export interface QueueCandidate {
  id: string;
  status: string;
  appointmentAt: string;
  submissionOrder: number;
}

export function earliestPendingForSlot(
  candidates: QueueCandidate[],
  appointmentAt: string,
): string | null {
  let earliest: QueueCandidate | null = null;
  for (const candidate of candidates) {
    if (candidate.status !== 'pending' || candidate.appointmentAt !== appointmentAt) {
      continue;
    }
    if (!earliest || candidate.submissionOrder < earliest.submissionOrder) {
      earliest = candidate;
    }
  }
  return earliest?.id ?? null;
}
