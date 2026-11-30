export type EventLifecycleStatus = "upcoming" | "live" | "on-demand";
export type EventStatusMode = "automatic" | EventLifecycleStatus;
export type EventAccessType =
  | "free"
  | "individual_purchase"
  | "membership_courses"
  | "membership_complete"
  | "career";

export type EventLifecycle = {
  statusMode: EventStatusMode;
  startsAt?: string;
  endsAt?: string;
  hasRecording: boolean;
  recordingDuration?: string;
  recordingAvailableFrom?: string;
  recordingAvailableUntil?: string;
  accessType: EventAccessType;
  individualPrice?: number;
  currency?: "USD";
};

export type EventViewer = {
  authenticated: boolean;
  membership: "free" | "courses" | "complete";
  careerStudent: boolean;
  purchasedEventIds: string[];
  registeredEventIds: string[];
};

export const demoEventViewer: EventViewer = {
  authenticated: true,
  membership: "complete",
  careerStudent: true,
  purchasedEventIds: ["live-011"],
  registeredEventIds: ["event-maraton-coaching", "event-pausa"],
};

export function getEventStatus(event: EventLifecycle, now = new Date()): EventLifecycleStatus {
  if (event.statusMode !== "automatic") return event.statusMode;

  const startsAt = event.startsAt ? new Date(event.startsAt) : null;
  const endsAt = event.endsAt ? new Date(event.endsAt) : null;
  if (startsAt && now < startsAt) return "upcoming";
  if (startsAt && endsAt && now >= startsAt && now <= endsAt) return "live";
  if (event.hasRecording && (!endsAt || now > endsAt)) return "on-demand";
  return "upcoming";
}

export function isRecordingAvailable(event: EventLifecycle, now = new Date()) {
  if (!event.hasRecording) return false;
  const availableFrom = event.recordingAvailableFrom
    ? new Date(event.recordingAvailableFrom)
    : null;
  const availableUntil = event.recordingAvailableUntil
    ? new Date(event.recordingAvailableUntil)
    : null;
  return (!availableFrom || now >= availableFrom) && (!availableUntil || now <= availableUntil);
}

export function canAccessEvent(
  eventId: string,
  event: EventLifecycle,
  viewer: EventViewer,
) {
  if (!viewer.authenticated && event.accessType !== "free") return false;
  switch (event.accessType) {
    case "free":
      return true;
    case "individual_purchase":
      return viewer.purchasedEventIds.includes(eventId);
    case "membership_courses":
      return viewer.membership === "courses" || viewer.membership === "complete";
    case "membership_complete":
      return viewer.membership === "complete";
    case "career":
      return viewer.careerStudent;
  }
}

export const eventStatusLabels: Record<EventLifecycleStatus, string> = {
  upcoming: "PRÓXIMO",
  live: "EN VIVO",
  "on-demand": "GRABADO",
};

export function getEventActionLabel(status: EventLifecycleStatus) {
  if (status === "live") return "Ingresar al encuentro";
  if (status === "on-demand") return "Ver grabación";
  return "Inscribirme";
}
