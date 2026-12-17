const PY_TOKEN_RE =
  /(#[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b(?:class|def|return|lambda|for|in|if|else|and|or|not)\b|\b(?:SearchProblem|ShortestPathProblem|CityMap|State|List|Tuple|str|float|bool)\b|\b[a-zA-Z_]\w*(?=\s*\())/g;

const PY_KEYWORDS = new Set([
  'class',
  'def',
  'return',
  'lambda',
  'for',
  'in',
  'if',
  'else',
  'and',
  'or',
  'not',
]);

const PY_CLASSES = new Set([
  'SearchProblem',
  'ShortestPathProblem',
  'CityMap',
  'State',
  'List',
  'Tuple',
  'str',
  'float',
  'bool',
]);

/**
 * Renders a syntax-highlighted Python code block using the shared `.code-block` styles.
 */
export default function CodeBlock({ code, style }) {
  const tokens = [];
  let lastIdx = 0;

  for (const m of code.matchAll(PY_TOKEN_RE)) {
    if (m.index > lastIdx) {
      tokens.push(code.slice(lastIdx, m.index));
    }
    const tok = m[0];
    let cls = 'py-fn';
    if (tok.startsWith('#')) cls = 'py-cmt';
    else if (tok.startsWith("'") || tok.startsWith('"')) cls = 'py-str';
    else if (PY_KEYWORDS.has(tok)) cls = 'py-kw';
    else if (PY_CLASSES.has(tok)) cls = 'py-cls';

    tokens.push(
      <span key={m.index} className={cls}>
        {tok}
      </span>
    );
    lastIdx = m.index + tok.length;
  }

  if (lastIdx < code.length) {
    tokens.push(code.slice(lastIdx));
  }

  return (
    <pre className="code-block" style={style}>
      <code>{tokens}</code>
    </pre>
  );
}
