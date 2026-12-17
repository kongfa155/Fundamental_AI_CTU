import { useState } from "react";
import { Link } from "react-router-dom";
import SpatialNav from "../components/SpatialNav.jsx";
import CodeBlock from "../components/CodeBlock.jsx";
import {
  FigGraphModel,
  FigGridCity,
  FigUCS,
  FigAStar,
  FigWaypoints,
  VisualCard,
  ImageLightbox,
} from "../components/Figures.jsx";

const BASE = import.meta.env.BASE_URL;
const imgUrl = (name) => `${BASE}images/report/${name}`;

const ALGO_TABLE = [
  [
    "UCS / Dijkstra (Prob. 1–2)",
    "Pops lowest cumulative cost g(s); stops on goal pop.",
    "O((V + E) log V) time • O(V) mem",
    "Yes (cost ≥ 0)",
  ],
  [
    "UCS + Bitmask (Prob. 3)",
    "Tracks visited waypoints via k-bit mask in state.",
    "Up to n × 2^k states",
    "Yes (cost ≥ 0)",
  ],
  [
    "A* via UCS Reduction (Prob. 4)",
    "Reweights edges by Cost + h(s') − h(s) to guide search.",
    "Same worst-case; far fewer pops",
    "Yes (consistent h)",
  ],
];

const CODE_PROBLEM_2 = `# Problem 2a: Modeling the Shortest Path Problem
class ShortestPathProblem(SearchProblem):
    def __init__(self, startLocation: str, endTag: str, cityMap: CityMap):
        self.startLocation = startLocation
        self.endTag = endTag
        self.cityMap = cityMap

    def startState(self) -> State:
        return State(location=self.startLocation)

    def isEnd(self, state: State) -> bool:
        return self.endTag in self.cityMap.tags[state.location]

    def actionSuccessorsAndCosts(self, state: State) -> List[Tuple[str, State, float]]:
        results = []
        for nextLocation, distance in self.cityMap.distances[state.location].items():
            results.append((nextLocation, State(location=nextLocation), distance))
        return results

# Problem 2b: Custom -- Plan a Route through Stanford
def getStanfordShortestPathProblem() -> ShortestPathProblem:
    cityMap = createStanfordMap()
    # Trường hợp 1, bình thường
    # startLocation = locationFromTag(makeTag("landmark", "gates"), cityMap)
    # endTag = makeTag("amenity", "food")
    # Trường hợp 2 bất thường
    startLocation = locationFromTag(makeTag("landmark", "gates"), cityMap)
    endTag = makeTag("amenity", "parking_entrance")
    return ShortestPathProblem(startLocation, endTag, cityMap)`;

const CODE_PROBLEM_3 = `# Problem 3a: State = (location, mask), bit i = đã qua waypoint i
# __init__: self.waypointTags = tuple(sorted(waypointTags))
def _coveredMask(self, location, mask=0):
    for i, tag in enumerate(self.waypointTags):
        if tag in self.cityMap.tags[location]:
            mask |= 1 << i
    return mask

def startState(self):
    return State(self.startLocation, memory=self._coveredMask(self.startLocation))

def isEnd(self, state):
    allCovered = state.memory == (1 << len(self.waypointTags)) - 1
    return allCovered and self.endTag in self.cityMap.tags[state.location]

def actionSuccessorsAndCosts(self, state):
    return [(loc, State(loc, memory=self._coveredMask(loc, state.memory)), dist)
            for loc, dist in self.cityMap.distances[state.location].items()]`;

const CODE_PROBLEM_4 = `# 4a: A* = UCS trên chi phí đã sửa (bên trong aStarReduction)
def actionSuccessorsAndCosts(self, state):
    h = heuristic.evaluate(state)
    return [(a, s, cost + heuristic.evaluate(s) - h)
            for a, s, cost in problem.actionSuccessorsAndCosts(state)]

# 4b: StraightLineHeuristic - đường chim bay tới đích gần nhất
def evaluate(self, state):
    here = self.cityMap.geoLocations[state.location]
    return min(computeDistance(here, end) for end in self.endGeoLocations)

# 4d: NoWaypointsHeuristic - UCS ngược từ node giả "END"
# Trong ReverseShortestPathProblem (isEnd luôn False):
def actionSuccessorsAndCosts(self, state):
    if state.location == "END":
        return [(loc, State(loc), 0.0)
                for loc, tags in cityMap.tags.items() if endTag in tags]
    return [(loc, State(loc), dist)
            for loc, dist in cityMap.distances[state.location].items()]

# NoWaypointsHeuristic.evaluate(): tra bảng, O(1)
def evaluate(self, state):
    return self.pastCosts[state.location]`;

export default function Ex2Intro() {
  const [zoomItem, setZoomItem] = useState(null);

  return (
    <div className="report-page-container">
      <SpatialNav
        currentPath="/bai-tap-2"
        leftTarget="/"
        leftLabel="Back to Home"
        rightTarget="/bai-tap-2/demo"
        rightLabel="Next: Demo 2"
      />

      <main className="page report-wide">
        <header className="page-header">
          <span className="page-topic-badge">
            PROJECT 2 &bull; SEARCH &amp; GRAPH ALGORITHMS
          </span>
          <h1>Route Planning (CS221)</h1>
          <p className="page-intro-lead">
            Full <b>Original Question → Group&apos;s Answer</b> breakdown across
            Grid City, real Stanford Campus routing (8,193 nodes), unordered
            waypoints, and A* heuristic acceleration.
          </p>
        </header>

        {/* Graph Modeling Overview */}
        <section>
          <h2>Graph Modeling (CityMap)</h2>
          <FigGraphModel />
          <div className="stats">
            <div className="stat">
              <span>startState()</span>
              <b>(startLoc, initMask)</b>
            </div>
            <div className="stat">
              <span>isEnd(state)</span>
              <b>Goal tag &amp; full mask</b>
            </div>
            <div className="stat">
              <span>Successors</span>
              <b>(nextLoc, newMask, meters)</b>
            </div>
          </div>
        </section>

        {/* Problem 1: Grid City */}
        <article className="logic-problem-card">
          <h2>Problem 1 — Grid City</h2>

          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Original Questions</span>
            <ul>
              <li>
                <b>1a:</b> What is the minimum cost to travel from{" "}
                <code>(0, 0)</code> to <code>(m, n)</code> (
                <code>m, n ≥ 0</code>)? Describe an optimal path and state
                whether it is unique.
              </li>
              <li>
                <b>1b (True/False):</b> (i) UCS never halts on an infinite grid;
                (ii) UCS explores only <code>0 ≤ x ≤ m, 0 ≤ y ≤ n</code>; (iii)
                UCS explores only states with past cost ≤ optimal cost to{" "}
                <code>(m, n)</code>.
              </li>
              <li>
                <b>1c (True/False):</b> (i) Adding an edge never increases min
                cost; (ii) Making an edge cost very small (or negative)
                guarantees UCS picks it; (iii) Adding +1 to every edge keeps the
                optimal path unchanged.
              </li>
            </ul>
          </div>

          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Answer</span>
            <div className="visual-grid-2" style={{ alignItems: "center" }}>
              <FigGridCity />
              <div>
                <div
                  className="visual-card"
                  style={{ marginBottom: "0.85rem" }}
                >
                  <div className="visual-card-title">
                    <span>1a: Optimal Path &amp; Cost</span>
                    <span className="info-chip blue" style={{ margin: 0 }}>
                      Unique: n + m(m+1)/2
                    </span>
                  </div>
                  <p className="visual-card-caption">
                    Move North <code>(0, +1)</code> <b>n</b> times, then East{" "}
                    <code>(+1, 0)</code> <b>m</b> times. Because stepping East
                    raises future x-step costs, climbing <code>y</code> first is
                    uniquely optimal.
                  </p>
                </div>
                <div className="visual-card">
                  <div className="visual-card-title">
                    1b &amp; 1c True / False
                  </div>
                  <div className="chip-row" style={{ margin: 0 }}>
                    <span className="info-chip amber">
                      1b(i) False — halts at goal
                    </span>
                    <span className="info-chip amber">
                      1b(ii) False — explores outside box
                    </span>
                    <span className="info-chip green">
                      1b(iii) True — pastCost ≤ opt
                    </span>
                    <span className="info-chip green">
                      1c(i) True — old paths remain
                    </span>
                    <span className="info-chip amber">
                      1c(ii) False — breaks with cost &lt; 0
                    </span>
                    <span className="info-chip amber">
                      1c(iii) False — penalizes longer hop counts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Problem 2: Shortest Path */}
        <article className="logic-problem-card">
          <h2>Problem 2 — Shortest Path on Stanford Map</h2>

          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Original Questions</span>
            <ul>
              <li>
                <b>2a:</b> Complete <code>ShortestPathProblem</code> (
                <code>startState</code>, <code>isEnd</code>,{" "}
                <code>actionSuccessorsAndCosts</code>) from a start node to the
                nearest node with <code>endTag</code>.
              </li>
              <li>
                <b>2b:</b> Run two Stanford map cases: (1) a normal insightful
                route, and (2) an anomalous/undesirable route revealing model
                flaws.
              </li>
              <li>
                <b>2c:</b> If many people use this system, what is its weakness,
                how does it affect users and non-users, and how can we reduce
                the model–reality gap?
              </li>
            </ul>
          </div>

          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Answer</span>
            <div className="chip-row" style={{ marginTop: 0 }}>
              <span className="info-chip blue">
                2a: State(loc), isEnd checks endTag, successors return (nextLoc,
                State(nextLoc), dist)
              </span>
              <span className="info-chip amber">
                2c: Ignores traffic/access → congests shared roads for everyone;
                fix with capacity &amp; restriction tags
              </span>
            </div>
            <div className="visual-grid-2">
              <VisualCard
                src={imgUrl("stanford-normal.png")}
                title="2b Normal: landmark=gates → amenity=food"
                caption="Cleanly routes from Gates Building to the nearest of 4 food spots on campus."
                onZoom={setZoomItem}
              />
              <VisualCard
                src={imgUrl("stanford-anomaly.png")}
                title="2b Anomaly: landmark=gates → parking_entrance"
                caption="Distance-only routing passes a restricted bollard gate (barrier=bollard, motor_vehicle=private, tourist_bus=no)."
                onZoom={setZoomItem}
              />
            </div>
            <div className="logic-sub-item">
              <div
                className="visual-card-title"
                style={{ marginBottom: "0.35rem" }}
              >
                <span>
                  Group&apos;s Implementation (
                  <code>CS221/route/submission.py</code>)
                </span>
                <span className="info-chip blue" style={{ margin: 0 }}>
                  2a &amp; 2b
                </span>
              </div>
              <CodeBlock code={CODE_PROBLEM_2} style={{ margin: 0 }} />
            </div>
          </div>
        </article>

        {/* Problem 3: Waypoints */}
        <article className="logic-problem-card">
          <h2>Problem 3 — Shortest Path with Unordered Waypoints</h2>

          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Original Questions</span>
            <ul>
              <li>
                <b>3a:</b> Find the shortest path from A to B visiting all
                waypoints in <code>K = &#123;X, Y&#125;</code> in any order (
                <code>startState</code>, <code>isEnd</code>,{" "}
                <code>actionSuccessorsAndCosts</code>).
              </li>
              <li>
                <b>3b:</b> What is the maximum number of states UCS can explore
                (<code>n</code> locations, <code>k</code> waypoint tags)?
              </li>
              <li>
                <b>3c:</b> Choose a start location, waypoint list, and end tag;
                visualize and analyze the chosen route.
              </li>
              <li>
                <b>3d (Ethics):</b> In ride-hailing apps, (1) what rest stops
                can be added, (2) what driver info should be collected, and (3)
                what misuse/privacy risks arise?
              </li>
            </ul>
          </div>

          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Answer</span>
            <div className="visual-grid-2" style={{ alignItems: "center" }}>
              <FigWaypoints />
              <VisualCard
                src={imgUrl("stanford-waypoints.png")}
                title="3c: stanford_stadium → 5 waypoints → food"
                caption="Visits green_library, tresidder, AOERC, bookstore, and gates before ending at amenity=food; won't stop early even if start has endTag."
                onZoom={setZoomItem}
              />
            </div>
            <div className="visual-grid-3">
              <div className="visual-card">
                <div className="visual-card-title">3a: Bitmask State</div>
                <p className="visual-card-caption">
                  <code>state = (loc, mask)</code> with sorted{" "}
                  <code>waypointTags</code>; <code>isEnd</code> requires{" "}
                  <code>mask == (1 &lt;&lt; k) − 1</code> and{" "}
                  <code>endTag</code>.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">
                  3b: Max States = n × 2^k
                </div>
                <p className="visual-card-caption">
                  Each of <code>n</code> locations pairs with <code>2^k</code>{" "}
                  visited subsets of the <code>k</code> waypoint tags.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">
                  3d: Driver Welfare &amp; Risks
                </div>
                <p className="visual-card-caption">
                  Add food/restroom/charging stops filtered by dietary &amp;
                  health needs; guard against overwork optimization and personal
                  data leaks.
                </p>
              </div>
            </div>
            <div className="logic-sub-item">
              <div
                className="visual-card-title"
                style={{ marginBottom: "0.35rem" }}
              >
                <span>
                  Group&apos;s Implementation (
                  <code>CS221/route/submission.py</code>)
                </span>
                <span className="info-chip blue" style={{ margin: 0 }}>
                  3a
                </span>
              </div>
              <CodeBlock code={CODE_PROBLEM_3} style={{ margin: 0 }} />
            </div>
          </div>
        </article>

        {/* Problem 4: A* */}
        <article className="logic-problem-card">
          <h2>Problem 4 — Accelerating Search with A*</h2>

          <div className="logic-block logic-block-prompt">
            <span className="logic-block-label">Original Questions</span>
            <ul>
              <li>
                <b>4a:</b> Implement A* by reducing it to the existing UCS
                framework (<code>aStarReduction</code>).
              </li>
              <li>
                <b>4b:</b> Write a heuristic returning the straight-line
                distance from the current location to the goal.
              </li>
              <li>
                <b>4d:</b> Write a heuristic returning the shortest road
                distance from any node to the goal (hint: run UCS backward from
                the goal).
              </li>
            </ul>
          </div>

          <div className="logic-block logic-block-solution">
            <span className="logic-block-label">Group&apos;s Answer</span>
            <div className="visual-grid-2">
              <FigUCS />
              <FigAStar />
            </div>
            <pre className="formula">
              4a Reduction: cost&apos;(s, a) = Cost(s, a, s&apos;) + h(s&apos;)
              − h(s) (total modified cost = true cost − h(start))
            </pre>
            <div className="visual-grid-2">
              <div className="visual-card">
                <div className="visual-card-title">
                  <span>4b: StraightLine Heuristic</span>
                  <span className="info-chip green" style={{ margin: 0 }}>
                    Admissible
                  </span>
                </div>
                <p className="visual-card-caption">
                  Takes min Haversine <code>computeDistance</code> to all nodes
                  matching <code>endTag</code>. Never overestimates real road
                  length.
                </p>
              </div>
              <div className="visual-card">
                <div className="visual-card-title">
                  <span>4d: NoWaypoints Heuristic</span>
                  <span className="info-chip blue" style={{ margin: 0 }}>
                    Precomputed Reverse UCS
                  </span>
                </div>
                <p className="visual-card-caption">
                  Runs one backward UCS in <code>__init__</code> from a dummy{" "}
                  <code>END</code> node (0-cost edges to all goal nodes;{" "}
                  <code>isEnd=False</code>), caching exact distances for O(1)
                  lookup.
                </p>
              </div>
            </div>
            <div className="logic-sub-item">
              <div
                className="visual-card-title"
                style={{ marginBottom: "0.35rem" }}
              >
                <span>
                  Group&apos;s Implementation (
                  <code>CS221/route/submission.py</code>)
                </span>
                <span className="info-chip blue" style={{ margin: 0 }}>
                  4a, 4b &amp; 4d
                </span>
              </div>
              <CodeBlock code={CODE_PROBLEM_4} style={{ margin: 0 }} />
            </div>
          </div>
        </article>

        {/* Summary Table */}
        <section>
          <h2>Algorithm Comparison Summary</h2>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Algorithm</th>
                  <th>Core Idea</th>
                  <th>Complexity</th>
                  <th>Optimal?</th>
                </tr>
              </thead>
              <tbody>
                {ALGO_TABLE.map(([algo, idea, comp, opt]) => (
                  <tr key={algo}>
                    <td>
                      <b>{algo}</b>
                    </td>
                    <td>{idea}</td>
                    <td>
                      <code>{comp}</code>
                    </td>
                    <td>{opt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="cta spatial-cta">
          <Link className="btn btn-secondary" to="/">
            ← Back to Home (Key ←)
          </Link>
          <Link className="btn btn-primary big-btn" to="/bai-tap-2/demo">
            Try Real Stanford Map Demo (Key →) →
          </Link>
        </div>
      </main>

      <ImageLightbox item={zoomItem} onClose={() => setZoomItem(null)} />
    </div>
  );
}
