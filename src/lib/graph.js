// File dữ liệu: public/data/stanford-graph.json (xuất bằng tools/export_graph.py)
// { radius, nodes: { id: { lat, lon, tags: [] } }, edges: { id: { id2: meters } } }
export async function loadGraph() {
  const res = await fetch(`${import.meta.env.BASE_URL}data/stanford-graph.json`);
  if (!res.ok) throw new Error('Failed to load data/stanford-graph.json');
  return res.json();
}

export const tagLabel = (t) => t.replace(/^(landmark|amenity)=/, '');

const KNOWN_TAG_COLORS = {
  'amenity=food': '#f59e0b',
  'landmark=bookstore': '#8b5cf6',
  'landmark=gates': '#ec4899',
  'landmark=green_library': '#06b6d4',
  'landmark=stanford_stadium': '#ea580c',
  'landmark=tresidder': '#6366f1',
};

const FALLBACK_PALETTE = [
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#ea580c',
  '#6366f1',
  '#84cc16',
  '#14b8a6',
  '#d946ef',
  '#0284c7',
];

export function tagColor(tag) {
  if (KNOWN_TAG_COLORS[tag]) return KNOWN_TAG_COLORS[tag];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = (hash * 31 + tag.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_PALETTE[hash % FALLBACK_PALETTE.length];
}
