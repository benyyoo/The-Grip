export function downloadGpx(name: string, pts: [number, number][]) {
  const body = pts.map(([a, o]) => `<trkpt lat="${a}" lon="${o}"/>`).join("");
  const xml = `<?xml version="1.0"?><gpx version="1.1" creator="karta" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>${body}</trkseg></trk></gpx>`;
  const url = URL.createObjectURL(new Blob([xml], { type: "application/gpx+xml" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${name}.gpx`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
