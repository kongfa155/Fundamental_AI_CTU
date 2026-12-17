import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SpatialNav from '../components/SpatialNav.jsx';
import {
  FigLogicPipeline,
  FigLiarPuzzle,
  FigIntSuccessors,
  FigQuantifierScope,
  FigSoundComplete,
  VisualCard,
  ImageLightbox,
} from '../components/Figures.jsx';

const BASE = import.meta.env.BASE_URL;
const imgUrl = (name) => `${BASE}images/report/${name}`;

const SYNTAX_ROWS = [
  ['Constant', "Constant('stanford')", 'stanford', 'stanford (lowercase)'],
  ['Variable', "'$x'", 'x', 'X (UPPERCASE)'],
  ['Propositional Atom', "Atom('Rain')", 'Rain', 'rain (lowercase)'],
  ['Predicate', "Atom('Likes', 'jon', '$y')", 'Likes(jon, y)', 'likes(jon, Y)'],
  ['Negation', 'Not(A)', '¬A', '\\+ A'],
  ['Conjunction (AND)', 'And(A, B) / AndList([A, B, C])', 'A ∧ B', 'A, B / A, B, C'],
  ['Disjunction (OR)', 'Or(A, B)', 'A ∨ B', 'A ; B'],
  ['Implication', 'Implies(A, B)', 'A → B', 'B :- A.'],
  ['Equivalence', 'Equiv(A, B)', 'A ↔ B', 'B :- A. and A :- B.'],
  ['Exclusive OR (XOR)', 'Xor(A, B)', 'A ⊕ B', '(A, \\+ B) ; (B, \\+ A)'],
  ['Equality / Inequality', 'Equals(x, y) / Not(Equals(x, y))', 'x = y / x ≠ y', 'X = Y / X \\= Y'],
  ['Quantifiers (∀ / ∃)', "Forall('$x', ...) / Exists('$y', ...)", '∀x / ∃y', 'Rule variables / body vars'],
  ['KB Operations', 'kb.tell(f) / kb.ask(f)', '—', 'assert/1 / ?- f.'],
];

const PROBLEM_TOC = [
  ['problem-syntax', 'Syntax Guide'],
  ['problem-1', '1. Propositional'],
  ['problem-2', '2. First-Order'],
  ['problem-3', '3. Liar Puzzle'],
  ['problem-4', '4. Odd/Even Ints'],
  ['problem-5', '5. Semantic Parsing'],
  ['problem-6', '6. Explainability'],
  ['problem-7', '7. Sound & Complete'],
];

const CODE_1 = `# 1a: "If it's summer and we're in California, then it doesn't rain."
def formula1a() -> Formula:
    Summer, California, Rain = Atom('Summer'), Atom('California'), Atom('Rain')
    return Implies(And(Summer, California), Not(Rain))

# 1b: "It's wet if and only if it is raining or the sprinklers are on."
def formula1b() -> Formula:
    Rain, Wet, Sprinklers = Atom('Rain'), Atom('Wet'), Atom('Sprinklers')
    return Equiv(Wet, Or(Rain, Sprinklers))

# 1c: "Either it's day or night (but not both)."
def formula1c() -> Formula:
    Day, Night = Atom('Day'), Atom('Night')
    return And(Or(Day, Night), Not(And(Day, Night)))`;

const CODE_2 = `# 2a: "Every person has a parent." (parent need not be a Person)
def formula2a() -> Formula:
    def Person(x): return Atom('Person', x)
    def Parent(x, y): return Atom('Parent', x, y)
    return Forall('$x', Implies(Person('$x'), Exists('$y', Parent('$x', '$y'))))

# 2b: "At least one person has no children." (child need not be a Person)
def formula2b() -> Formula:
    def Person(x): return Atom('Person', x)
    def Child(x, y): return Atom('Child', x, y)
    return Exists('$x', And(Person('$x'), Not(Exists('$y', Child('$x', '$y')))))

# 2c: Define Father(x, y) [x has father y] via Male and Parent
def formula2c() -> Formula:
    def Male(x): return Atom('Male', x)
    def Parent(x, y): return Atom('Parent', x, y)
    def Father(x, y): return Atom('Father', x, y)
    return Forall('$x', Forall('$y', Equiv(Father('$x', '$y'), And(Male('$y'), Parent('$x', '$y')))))

# 2d: Define Granddaughter(x, y) [x has granddaughter y] via Female and Child
def formula2d() -> Formula:
    def Female(x): return Atom('Female', x)
    def Child(x, y): return Atom('Child', x, y)
    def Granddaughter(x, y): return Atom('Granddaughter', x, y)
    return Forall('$x', Forall('$y', Equiv(
        Granddaughter('$x', '$y'),
        And(Female('$y'), Exists('$z', And(Child('$z', '$y'), Child('$x', '$z'))))
    )))`;

const CODE_3 = `def TellTruth(x: Union[str, Term]) -> Atom: return Atom('TellTruth', x)
def CrashedServer(x: Union[str, Term]) -> Atom: return Atom('CrashedServer', x)

def liar() -> List[Formula]:
    john, susan, mark, nicole = Constant('john'), Constant('susan'), Constant('mark'), Constant('nicole')
    formulas: List[Formula] = []
    # 3a-0: Mark says: "It wasn't me!"
    formulas.append(Equiv(TellTruth(mark), Not(CrashedServer(mark))))
    # 3a-1: John says: "It was Nicole!"
    formulas.append(Equiv(TellTruth(john), CrashedServer(nicole)))
    # 3a-2: Nicole says: "It wasn't me, it was Susan!"
    formulas.append(Equiv(TellTruth(nicole), And(Not(CrashedServer(nicole)), CrashedServer(susan))))
    # 3a-3: Susan says: "Nicole's a liar."
    formulas.append(Equiv(TellTruth(susan), Not(TellTruth(nicole))))
    # 3a-4: Exactly one person is telling the truth.
    formulas.append(Exists('$x', And(TellTruth('$x'), Forall('$y', Implies(TellTruth('$y'), Equals('$x', '$y'))))))
    # 3a-5: Exactly one person crashed the server.
    formulas.append(Exists('$x', And(CrashedServer('$x'), Forall('$y', Implies(CrashedServer('$y'), Equals('$x', '$y'))))))
    return formulas`;

const CODE_4 = `def Even(x): return Atom('Even', x)
def Odd(x): return Atom('Odd', x)
def Successor(x, y): return Atom('Successor', x, y)  # y is successor of x
def Larger(x, y): return Atom('Larger', x, y)        # x is larger than y

def ints() -> Tuple[List[Formula], Formula]:
    formulas = [
        # 4a-0: Each x has a unique successor y != x
        Forall('$x', Exists('$y', And(
            And(Successor('$x', '$y'), Not(Equals('$x', '$y'))),
            Forall('$z', Implies(Successor('$x', '$z'), Equals('$y', '$z')))
        ))),
        # 4a-1: Each number is either odd or even, not both
        Forall('$x', Equiv(Odd('$x'), Not(Even('$x')))),
        # 4a-2 & 4a-3: Parity alternates on successor
        Forall('$x', Forall('$y', Implies(And(Even('$x'), Successor('$x', '$y')), Odd('$y')))),
        Forall('$x', Forall('$y', Implies(And(Odd('$x'), Successor('$x', '$y')), Even('$y')))),
        # 4a-4: Successor of x is larger than x
        Forall('$x', Forall('$y', Implies(Successor('$x', '$y'), Larger('$y', '$x')))),
        # 4a-5: Larger is transitive
        Forall('$x', Forall('$y', Forall('$z', Implies(And(Larger('$x', '$y'), Larger('$y', '$z')), Larger('$x', '$z'))))),
    ]
    query = Forall('$x', Exists('$y', And(Even('$y'), Larger('$y', '$x'))))
    return formulas, query`;

const CODE_5 = `def createRule1() -> GrammarRule:
    return GrammarRule('$Clause', ['every', '$Noun', '$Verb', 'some', '$Noun'],
        lambda s: Forall('$x', Implies(Atom(s[0].title(), '$x'),
            Exists('$y', And(Atom(s[2].title(), '$y'), Atom(s[1].title(), '$x', '$y'))))))

def createRule2() -> GrammarRule:
    return GrammarRule('$Clause', ['there', 'is', 'some', '$Noun', 'that', 'every', '$Noun', '$Verb'],
        lambda s: Exists('$x', And(Atom(s[0].title(), '$x'),
            Forall('$y', Implies(Atom(s[1].title(), '$y'), Atom(s[2].title(), '$y', '$x'))))))

def createRule3() -> GrammarRule:
    return GrammarRule('$Clause',
        ['if', 'a', '$Noun', '$Verb', 'a', '$Noun', 'then', 'the', 'former', '$Verb', 'the', 'latter'],
        lambda s: Forall('$x', Forall('$y', Implies(
            AndList([Atom(s[0].title(), '$x'), Atom(s[2].title(), '$y'), Atom(s[1].title(), '$x', '$y')]),
            Atom(s[3].title(), '$x', '$y')))))`;

const PY_TOKEN_RE = /(#[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b(?:def|return|lambda|for|in|if|else|and|or|not)\b|\b(?:Atom|Constant|Implies|Equiv|And|AndList|Or|Not|Xor|Equals|Forall|Exists|GrammarRule|Formula|List|Tuple|Term|Union|str)\b|\b[a-zA-Z_]\w*(?=\s*\())/g;

const PY_KEYWORDS = new Set(['def', 'return', 'lambda', 'for', 'in', 'if', 'else', 'and', 'or', 'not']);
const PY_CLASSES = new Set([
  'Atom', 'Constant', 'Implies', 'Equiv', 'And', 'AndList', 'Or', 'Not', 'Xor',
  'Equals', 'Forall', 'Exists', 'GrammarRule', 'Formula', 'List', 'Tuple', 'Term', 'Union', 'str',
]);

function CodeBlock({ code, style }) {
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
    tokens.push(<span key={m.index} className={cls}>{tok}</span>);
    lastIdx = m.index + tok.length;
  }
  if (lastIdx < code.length) tokens.push(code.slice(lastIdx));

  return (
    <pre className="code-block" style={style}>
      <code>{tokens}</code>
    </pre>
  );
}

export default function Ex3() {
  const nav = useNavigate();
  const [zoomItem, setZoomItem] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        nav('/');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nav]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="report-page-container">
      <SpatialNav
        currentPath="/bai-tap-3"
        leftTarget="/"
        leftLabel="Back to Home"
        rightTarget={null}
        rightLabel=""
      />

      <main className="page report-wide">
        <header className="page-header">
          <span className="page-topic-badge">PROJECT 3 &bull; CS221 LOGIC</span>
          <h1>Formal Logic &amp; Automated Reasoning (CS221)</h1>
          <p className="page-intro-lead">
            Visual reference of all 7 CS221 Logic problems in <b>Problem Statement → Group&apos;s Solution</b> format, supported by deduction diagrams and NLI execution output.
          </p>
        </header>

        <FigLogicPipeline />

        <nav className="logic-toc" aria-label="Problem jump links">
          {PROBLEM_TOC.map(([id, label]) => (
            <button key={id} type="button" className="logic-toc-chip" onClick={() => scrollTo(id)}>
              {label}
            </button>
          ))}
        </nav>

        {/* Syntax Reference */}
        <section id="problem-syntax">
          <h2>Syntax Comparison (Python vs. Math vs. Prolog)</h2>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Concept</th>
                  <th>Python (CS221)</th>
                  <th>Math</th>
                  <th>Prolog</th>
                </tr>
              </thead>
              <tbody>
                {SYNTAX_ROWS.map(([concept, py, math, prolog]) => (
                  <tr key={concept}>
                    <td><b>{concept}</b></td>
                    <td><code>{py}</code></td>
                    <td>{math}</td>
                    <td><code>{prolog}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Problem 1 */}
        <article id="problem-1" className="logic-problem-card">
          <h2>Problem 1: Propositional Logic</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip blue">1a: &quot;If summer and California → not raining&quot;</span>
              <span className="info-chip blue">1b: &quot;Wet ↔ raining or sprinklers on&quot;</span>
              <span className="info-chip blue">1c: &quot;Either day or night (not both)&quot;</span>
            </div>
            <p className="hint" style={{ marginBottom: 0 }}>
              Goal: map English connectives (<code>if...then</code>, <code>iff</code>, <code>XOR</code>) into <code>Atom</code> formulas; verified via model checking (<code>grader.py 1a–1c</code>).
            </p>
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <CodeBlock code={CODE_1} />
          </div>
        </article>

        {/* Problem 2 */}
        <article id="problem-2" className="logic-problem-card">
          <h2>Problem 2: First-Order Logic (FOL)</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip blue">2a: Every person has a parent</span>
              <span className="info-chip blue">2b: At least one person has no children</span>
              <span className="info-chip blue">2c: Define Father(x, y)</span>
              <span className="info-chip blue">2d: Define Granddaughter(x, y)</span>
            </div>
            <p className="hint" style={{ marginBottom: 0 }}>
              Goal: use <code>Forall</code>, <code>Exists</code>, and <code>Equiv</code> without adding unrequested type or distinctness constraints.
            </p>
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <CodeBlock code={CODE_2} />
          </div>
        </article>

        {/* Problem 3 */}
        <article id="problem-3" className="logic-problem-card">
          <h2>Problem 3: Liar Puzzle</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip">Mark: &quot;Wasn&apos;t me!&quot;</span>
              <span className="info-chip">John: &quot;It was Nicole!&quot;</span>
              <span className="info-chip">Nicole: &quot;Not me, Susan!&quot;</span>
              <span className="info-chip">Susan: &quot;Nicole&apos;s a liar.&quot;</span>
              <span className="info-chip amber">Exactly 1 truth-teller &amp; 1 culprit</span>
            </div>
            <p className="hint" style={{ marginBottom: 0 }}>
              Encode all 6 facts in exact order (<code>3a-0</code> … <code>3a-5</code>) so the KB infers <code>CrashedServer(&apos;$x&apos;)</code>.
            </p>
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <FigLiarPuzzle />
            <CodeBlock code={CODE_3} />
          </div>
        </article>

        {/* Problem 4 */}
        <article id="problem-4" className="logic-problem-card">
          <h2>Problem 4: Odd and Even Integers</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip">0: Unique successor y ≠ x</span>
              <span className="info-chip">1: Odd XOR Even</span>
              <span className="info-chip">2–3: Even ↔ Odd successor</span>
              <span className="info-chip">4: Successor &gt; x</span>
              <span className="info-chip">5: Larger is transitive</span>
              <span className="info-chip blue">Query: ∀x ∃y. Even(y) ∧ y &gt; x</span>
            </div>
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <FigIntSuccessors />
            <CodeBlock code={CODE_4} />
          </div>
        </article>

        {/* Problem 5 */}
        <article id="problem-5" className="logic-problem-card">
          <h2>Problem 5: Semantic Parsing</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip blue">Rule 1: every $Noun $Verb some $Noun</span>
              <span className="info-chip blue">Rule 2: there is some $Noun that every $Noun $Verb</span>
              <span className="info-chip blue">Rule 3: if a $N $V a $N then former $V latter</span>
            </div>
            <FigQuantifierScope />
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <div className="visual-grid-2" style={{ alignItems: 'start' }}>
              <CodeBlock code={CODE_5} style={{ margin: 0 }} />
              <VisualCard
                src={imgUrl('nli-demo.png')}
                title="Live NLI Session (python3 nli.py)"
                caption="Teaches 'Every person likes some cat' & 'Every cat is a mammal', then infers 'Yes.' for 'Every person likes some mammal?'."
                onZoom={setZoomItem}
              />
            </div>
          </div>
        </article>

        {/* Problem 6 */}
        <article id="problem-6" className="logic-problem-card">
          <h2>Problem 6: Explainability of Logic-Based Systems</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement (GDPR Art. 15 &amp; Liar&apos;s Puzzle)</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip">1. Respect</span>
              <span className="info-chip">2. Fairness of Rules</span>
              <span className="info-chip">3. Contesting Decisions</span>
              <span className="info-chip">4. Changing User Behavior</span>
            </div>
            <p className="hint" style={{ marginBottom: 0 }}>
              (a) What extra output acts as an explanation? (b) Why might it be inadequate? (c) Which of the 4 criteria are met?
            </p>
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <div className="visual-grid-3">
              <div className="visual-card">
                <div className="visual-card-title">(a) System Explanation</div>
                <p className="visual-card-caption">
                  Returns the explicit KB (facts/rules) and formal derivation steps or variable bindings proving the conclusion.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">(b) Inadequacy Risk</div>
                <p className="visual-card-caption">
                  Misspecified models (e.g., forced &quot;1 culprit among 4&quot; or &quot;1 truth-teller&quot;) yield valid proofs from false/incomplete premises.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">(c) 4 Criteria Check</div>
                <p className="visual-card-caption">
                  Partially meets <b>Fairness</b> &amp; <b>Contesting</b> (inspectable rules), but fails <b>Respect</b> (dense FOL) &amp; <b>Behavior Change</b>.
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Problem 7 */}
        <article id="problem-7" className="logic-problem-card">
          <h2>Problem 7: Soundness &amp; Completeness</h2>
          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Problem Statement</span>
            <pre className="formula" style={{ margin: '0.25rem 0 0.75rem' }}>
              Policy: Consented(x) ∧ (Beneficial(x) ∨ Neutral(x)) ∧ ¬(Harmful(x) ∧ HighRisk(x)){'\n'}
              Intern: Consented(x) ∧ Beneficial(x) ∧ ¬(Harmful(x) ∧ HighRisk(x))
            </pre>
            <div className="chip-row" style={{ marginBottom: 0 }}>
              <span className="info-chip amber">Case1: Consented, Beneficial, Harmful, HighRisk</span>
              <span className="info-chip green">Case2: Consented, ¬Beneficial, Neutral, Safe</span>
            </div>
          </div>
          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Solution</span>
            <FigSoundComplete />
            <div className="visual-grid-2">
              <div className="visual-card">
                <div className="visual-card-title">(a) Sound? Complete? Disagreement</div>
                <p className="visual-card-caption">
                  <b>Sound</b> (stricter than policy) but <b>incomplete</b> (drops <code>Neutral(x)</code>). Disagrees on <b>Case2</b> (policy permits; checker rejects).
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">(b) Dual-Use Ethics Gap</div>
                <p className="visual-card-caption">
                  Even a sound &amp; complete checker only enforces static rules; consented/beneficial EHR queries can still enable downstream misuse.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">(c) Safety-Critical → System A</div>
                <p className="visual-card-caption">
                  Pick <b>System A (Sound)</b>: guarantees zero false conclusions (<code>{'{KB ⊢ f} ⊆ {KB ⊨ f}'}</code>) when errors carry severe harm.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">(d) Human Verifier → System B</div>
                <p className="visual-card-caption">
                  Pick <b>System B (Complete)</b>: captures all true conclusions (<code>{'{KB ⊢ f} ⊇ {KB ⊨ f}'}</code>) while the verifier filters out false positives.
                </p>
              </div>
            </div>
          </div>
        </article>

        <div className="cta spatial-cta">
          <Link className="btn btn-primary big-btn" to="/">
            ↑ Back to Home (Key ↑ or ←)
          </Link>
        </div>
      </main>

      <ImageLightbox item={zoomItem} onClose={() => setZoomItem(null)} />
    </div>
  );
}
