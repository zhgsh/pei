import React from 'react';

interface RoleplayTextProps {
  content: string;
  isUser?: boolean;
}

export const RoleplayText: React.FC<RoleplayTextProps> = ({ content, isUser }) => {
  // Split by *action* segments
  const parts = content.split(/(\*[^*]+\*)/g);

  return (
    <div className="whitespace-pre-wrap break-words leading-relaxed">
      {parts.map((part, idx) => {
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          const inner = part.slice(1, -1);
          return (
            <span
              key={idx}
              className={`italic ${
                isUser ? 'text-rose-100/80' : 'text-slate-400'
              }`}
            >
              {inner}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </div>
  );
};
