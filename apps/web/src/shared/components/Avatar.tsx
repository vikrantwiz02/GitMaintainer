import { cn } from '../utils/cn';

interface AvatarProps {
  login: string;
  avatarUrl: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const sizes = { xs: 'w-5 h-5', sm: 'w-6 h-6', md: 'w-8 h-8' };

export function Avatar({ login, avatarUrl, size = 'sm', className }: AvatarProps) {
  return (
    <img
      src={avatarUrl}
      alt={login}
      title={`@${login}`}
      className={cn('rounded-full ring-1 ring-white dark:ring-gray-800', sizes[size], className)}
    />
  );
}

interface AvatarStackProps {
  users: Array<{ login: string; avatarUrl: string }>;
  max?: number;
  size?: AvatarProps['size'];
}

export function AvatarStack({ users, max = 3, size = 'xs' }: AvatarStackProps) {
  const visible = users.slice(0, max);
  const overflow = users.length - max;

  return (
    <div className="flex -space-x-1">
      {visible.map((u) => (
        <Avatar key={u.login} {...u} size={size} />
      ))}
      {overflow > 0 && (
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 text-xs text-gray-600 dark:text-gray-300 ring-1 ring-white dark:ring-gray-800">
          +{overflow}
        </span>
      )}
    </div>
  );
}
