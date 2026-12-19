// Render the 27 catalog thumbnails in the browser with the actual design code.
const previewCache = new Map();
function previewArt(i,p) {
  const key = i*3+p;
  if (!previewCache.has(key)) {
    const svg = artwork(recState(i),0,p);
    const blob = new Blob([svg], {type:'image/svg+xml'});
    previewCache.set(key, URL.createObjectURL(blob));
  }
  return previewCache.get(key);
}
