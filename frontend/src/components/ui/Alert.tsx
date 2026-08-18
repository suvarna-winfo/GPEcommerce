interface AlertProps {
  tone?: 'error' | 'info' | 'success';
  children: React.ReactNode;
}

const TONE = {
  error: 'border-red-200 bg-red-50 text-red-700',
  info: 'border-blue-200 bg-blue-50 text-blue-700',
  success: 'border-green-200 bg-green-50 text-green-700',
} as const;

export function Alert({ tone = 'info', children }: AlertProps) {
  return (
    <div className={`rounded-md border px-4 py-3 text-sm ${TONE[tone]}`} role="alert">
      {children}
    </div>
  );
}
