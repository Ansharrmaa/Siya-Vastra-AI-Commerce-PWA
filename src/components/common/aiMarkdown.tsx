import React from 'react';

export function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    if (match[1] !== undefined) {
      parts.push(
        <strong key={key++} className="font-bold text-slate-900">
          {match[1]}
        </strong>
      );
    } else if (match[2] !== undefined) {
      parts.push(
        <em key={key++} className="italic text-slate-600">
          {match[2]}
        </em>
      );
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts;
}

export function renderFormattedAiMessage(content: string): React.ReactNode {
  const lines = content.split(/\r?\n/);
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ') || line.startsWith('## ')) {
          return (
            <p key={idx} className="font-bold text-slate-900 text-xs sm:text-sm pt-1">
              {renderInlineMarkdown(line.replace(/^#{2,3}\s+/, ''))}
            </p>
          );
        }

        if (line.startsWith('* ') || line.startsWith('- ') || line.startsWith('• ')) {
          const itemText = line.replace(/^[*•-]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#881337] mt-1.5 shrink-0" />
              <span className="flex-1 text-slate-700">{renderInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-slate-700">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}
