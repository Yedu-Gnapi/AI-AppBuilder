'use client';

interface LoaderProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Loader({ message = 'Generating with AI...', size = 'md' }: LoaderProps) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <div className="relative">
        <div className={`${sizes[size]} rounded-full border-2 border-[var(--border)] border-t-[var(--accent-green)] animate-spin`} />
        <div className={`absolute inset-0 rounded-full border-2 border-transparent border-b-[var(--accent-blue)] animate-spin`} style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
      </div>
      <p className="text-[var(--text-secondary)] text-sm">{message}</p>
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)]" style={{ animation: `blink 1.2s ${i * 0.2}s ease-in-out infinite` }} />
        ))}
      </div>
    </div>
  );
}
