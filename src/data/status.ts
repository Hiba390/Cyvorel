// The single source for every status chip on the site.
// TODO(owner): confirm each label, set confirmed to true, and update AS_OF.
// `npm run check:publish` fails while any entry is unconfirmed.

export const AS_OF = '2026-11-30';

export type StatusLabel = 'Available' | 'Limited' | 'In qualification' | 'Planned';

export interface Status {
  name: string;
  label: StatusLabel;
  asOf: string;
  confirmed: boolean;
}

const entry = (name: string, label: StatusLabel): Status => ({
  name,
  label,
  asOf: AS_OF,
  confirmed: false,
});

export const statuses = {
  documentUpload: entry('Document upload', 'In qualification'),
  supportedExports: entry('Supported exports', 'In qualification'),
  systemConnections: entry('System connections', 'Planned'),
  agentCollection: entry('Agents help collect and organise records', 'In qualification'),
  agentDrafting: entry('Agents suggest matches and draft reviews', 'In qualification'),
  agentFollowUp: entry('Agents follow up on overdue actions', 'In qualification'),
  vciso: entry('vCISO advice', 'Limited'),
  vdpo: entry('vDPO advice', 'Limited'),
  managedTrust: entry('Managed Trust Assurance', 'In qualification'),
  technicalTesting: entry('Handoff to technical testing providers', 'In qualification'),
} satisfies Record<string, Status>;

export type StatusKey = keyof typeof statuses;
