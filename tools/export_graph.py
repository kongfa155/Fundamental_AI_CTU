"""Xuất bản đồ CS221 sang JSON cho web.

Chạy trong thư mục bài tập CS221 (nơi có mapUtil.py và data/stanford.pbf):
    python export_graph.py
Sau đó chép stanford-graph.json vào  report-web/public/data/
"""
import json

from mapUtil import RADIUS_EARTH, createStanfordMap

m = createStanfordMap()
out = {
    "radius": RADIUS_EARTH,
    "nodes": {
        k: {"lat": round(g.latitude, 7), "lon": round(g.longitude, 7), "tags": list(m.tags[k])}
        for k, g in m.geoLocations.items()
    },
    "edges": {k: {n: round(d, 3) for n, d in m.distances[k].items()} for k in m.distances},
}
with open("stanford-graph.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print(len(out["nodes"]), "nodes")
