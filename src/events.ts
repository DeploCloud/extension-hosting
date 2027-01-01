import type { EventName, EventPayload } from "@deplocloud/sdk/manifest";
import { lookFirst, wake } from "./engine";
import { all } from "./shared/store";
import { warnFull } from "./warnings";

type Handler = (event: EventPayload) => Promise<void>;

const hurry: Handler = async ({ appId }) => {
  if (appId) await wake(appId);
};

const warnTeam: Handler = async ({ teamId }) => {
  if (!teamId) return;
  // A team with more Apps than a run has calls: the rest is warned by the reconciliation.
  for (const s of await all("services", { team_id: teamId })) await warnFull(s);
};

const appChanged: Handler = async ({ appId }) => {
  if (appId) await lookFirst({ app_id: appId });
};

const teamChanged: Handler = async ({ teamId }) => {
  if (teamId) await lookFirst({ team_id: teamId });
};

export const events = {
  "deployment.succeeded": hurry,
  "deployment.failed": hurry,
  "database.ready": hurry,
  "team.usage_high": warnTeam,
  "app.state_changed": appChanged,
  "team.state_changed": teamChanged,
} satisfies Partial<Record<EventName, Handler>>;
