import type { DashboardItem } from '../types';
import { StatusGroup } from './StatusGroup';
import { EmptyState } from '@/shared/components/EmptyState';

interface PriorityInboxProps {
  items: DashboardItem[];
}

const GROUPS: Array<{
  id: string;
  label: string;
  icon: string;
  filter: (item: DashboardItem) => boolean;
  defaultOpen: boolean;
  accentClass: string;
}> = [
  {
    id: 'urgent',
    label: 'Urgent',
    icon: '🔴',
    filter: (i) => i.statusGroup === 'urgent',
    defaultOpen: true,
    accentClass: 'border-l-4 border-l-red-400',
  },
  {
    id: 'in_progress',
    label: 'In Progress',
    icon: '🔵',
    filter: (i) => i.statusGroup === 'in_progress',
    defaultOpen: true,
    accentClass: 'border-l-4 border-l-blue-400',
  },
  {
    id: 'waiting',
    label: 'Waiting for Response',
    icon: '🟡',
    filter: (i) => i.statusGroup === 'waiting',
    defaultOpen: true,
    accentClass: 'border-l-4 border-l-amber-400',
  },
  {
    id: 'done',
    label: 'Done / Merged',
    icon: '🟢',
    filter: (i) => i.statusGroup === 'done',
    defaultOpen: false,
    accentClass: 'border-l-4 border-l-green-400',
  },
  {
    id: 'watching',
    label: 'Watching',
    icon: '👁',
    filter: (i) => i.statusGroup === 'watching',
    defaultOpen: true,
    accentClass: 'border-l-4 border-l-sky-300',
  },
  {
    id: 'closed',
    label: 'Closed',
    icon: '⬜',
    filter: (i) => i.statusGroup === 'closed',
    defaultOpen: false,
    accentClass: 'border-l-4 border-l-gray-300',
  },
];

export function PriorityInbox({ items }: PriorityInboxProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon="🎉"
        title="You're all caught up!"
        description="No open issues or PRs need your attention right now."
      />
    );
  }

  return (
    <div className="space-y-2">
      {GROUPS.map((group) => (
        <StatusGroup
          key={group.id}
          label={group.label}
          icon={group.icon}
          items={items.filter(group.filter)}
          defaultOpen={group.defaultOpen}
          accentClass={group.accentClass}
        />
      ))}
    </div>
  );
}
