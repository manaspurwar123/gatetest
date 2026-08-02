import React from 'react';
import katex from 'katex';

interface FormattedTextProps {
  text: string;
  className?: string;
}

export default function FormattedText({ text, className = '' }: FormattedTextProps) {
  if (!text) return null;

  // Clean raw escaped newlines if present from AI JSON output
  let cleaned = text.replace(/\\n/g, '\n').replace(/\\t/g, '\t');

  // Helper to render KaTeX math string securely with fallback
  const renderMath = (mathStr: string, displayMode: boolean) => {
    try {
      const html = katex.renderToString(mathStr.trim(), {
        displayMode,
        throwOnError: false,
      });
      return <span key={Math.random()} dangerouslySetInnerHTML={{ __html: html }} />;
    } catch (e) {
      return <code key={Math.random()} className="bg-gray-100 px-1 font-mono text-sm">{mathStr}</code>;
    }
  };

  // Split text into lines to preserve structure & code blocks
  const lines = cleaned.split('\n');
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  const renderedElements: React.ReactNode[] = [];

  const processTextWithMath = (str: string): React.ReactNode[] => {
    // Regex for $$...$$, $...$, \[...\], \(...\)
    const mathRegex = /(\$\$.*?\$\$|\$.*?\$|\\\[.*?\\\]|\\\(.*?\\\))/gs;
    const parts = str.split(mathRegex);

    return parts.map((part, idx) => {
      if (!part) return null;

      if (part.startsWith('$$') && part.endsWith('$$')) {
        return renderMath(part.slice(2, -2), true);
      }
      if (part.startsWith('\\[') && part.endsWith('\\]')) {
        return renderMath(part.slice(2, -2), true);
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        return renderMath(part.slice(1, -1), false);
      }
      if (part.startsWith('\\(') && part.endsWith('\\)')) {
        return renderMath(part.slice(2, -2), false);
      }

      // Check if text contains bare LaTeX commands like \frac{a}{b} or \sqrt{x} without $
      if (/\\(frac|sqrt|sum|int|lim|alpha|beta|gamma|delta|theta|lambda|pi|infty|times|le|ge|neq|approx|log|matrix|begin)/.test(part)) {
        // Try rendering as inline math
        return renderMath(part, false);
      }

      return <span key={idx}>{part}</span>;
    });
  };

  lines.forEach((line, index) => {
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        const codeText = codeBuffer.join('\n');
        renderedElements.push(
          <pre key={`code-${index}`} className="my-2 p-3 bg-gray-900 text-gray-100 text-sm font-mono rounded-lg overflow-x-auto">
            <code>{codeText}</code>
          </pre>
        );
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      return;
    }

    // Normal line processing
    renderedElements.push(
      <React.Fragment key={index}>
        {index > 0 && <br />}
        {processTextWithMath(line)}
      </React.Fragment>
    );
  });

  // Handle unclosed code block
  if (inCodeBlock && codeBuffer.length > 0) {
    renderedElements.push(
      <pre key="code-end" className="my-2 p-3 bg-gray-900 text-gray-100 text-sm font-mono rounded-lg overflow-x-auto">
        <code>{codeBuffer.join('\n')}</code>
      </pre>
    );
  }

  return <div className={`leading-relaxed whitespace-pre-wrap ${className}`}>{renderedElements}</div>;
}
