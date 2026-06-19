import React, { useState } from 'react';

export default function CodeBlock({ code, language = 'javascript', title }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Simple syntax highlighting via regex replacements (no external dep needed)
  const highlight = (src) => {
    const lines = src.split('\n');
    return lines.map((line, i) => {
      let colored = line
        // Comments
        .replace(/(\/\/.*$)/g, '<span style="color:#6a9955;font-style:italic">$1</span>')
        // Strings
        .replace(/(&quot;[^&]*&quot;|'[^']*'|`[^`]*`)/g, '<span style="color:#ce9178">$1</span>')
        // Keywords
        .replace(/\b(const|let|var|function|async|await|return|if|else|try|catch|throw|new|class|import|export|default|for|of|in)\b/g,
          '<span style="color:#569cd6">$1</span>')
        // Functions
        .replace(/\b(\w+)(?=\s*\()/g, '<span style="color:#dcdcaa">$1</span>')
        // Numbers
        .replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#b5cea8">$1</span>');

      return `<span style="display:block;min-height:1.4em" key="${i}">${colored}</span>`;
    }).join('');
  };

  const escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const highlighted = highlight(escaped);

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <div style={styles.dots}>
          <span style={{ ...styles.dot, background: '#ff5f57' }} />
          <span style={{ ...styles.dot, background: '#febc2e' }} />
          <span style={{ ...styles.dot, background: '#28c840' }} />
        </div>
        {title && <span style={styles.title}>{title}</span>}
        <button onClick={handleCopy} style={styles.copyBtn}>
          {copied ? '✓ Copied' : '⎘ Copy'}
        </button>
      </div>
      <pre style={styles.pre}>
        <code
          style={styles.code}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  );
}

const styles = {
  wrap: {
    borderRadius: '10px', overflow: 'hidden',
    border: '1px solid #2d2d2d', background: '#1e1e1e'
  },
  header: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 14px', background: '#2d2d2d', borderBottom: '1px solid #3d3d3d'
  },
  dots: { display: 'flex', gap: '5px' },
  dot: { width: '10px', height: '10px', borderRadius: '50%' },
  title: { flex: 1, fontSize: '12px', color: '#999', fontFamily: 'monospace' },
  copyBtn: {
    padding: '3px 10px', borderRadius: '4px', background: '#3d3d3d',
    color: '#ccc', fontSize: '11px', fontWeight: '600', border: 'none',
    cursor: 'pointer', fontFamily: 'monospace'
  },
  pre: { margin: 0, padding: '16px', overflowX: 'auto', background: '#1e1e1e' },
  code: {
    fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
    fontSize: '12px', lineHeight: '1.6', color: '#d4d4d4', display: 'block'
  }
};
