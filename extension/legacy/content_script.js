/** implements:REQ-CE-Vis-003 */
async function fetchTranscriptProgrammatically() {
  // 1. Grab the page HTML or inspect window.ytInitialPlayerResponse
  const html = document.documentElement.innerHTML;
  const match = html.match(/"captionTracks":(\[.*?\])/);
  if (!match) return null;

  const captionTracks = JSON.parse(match[1]);
  if (!captionTracks.length) return null;

  // 2. Pick the first track (or filter by languageCode, e.g., 'en')
  const track =
    captionTracks.find(/** implements:REQ-CE-Vis-003 */ (t) => t.languageCode === "en") || captionTracks[0];

  // 3. Fetch the transcript as JSON using fmt=json3
  const response = await fetch(`${track.baseUrl}&fmt=json3`);
  const data = await response.json();

  // 4. Combine all text segments into a single string
  const transcript = data.events
    ?.filter(/** implements:REQ-CE-Vis-003 */ (event) => event.segs)
    .map(/** implements:REQ-CE-Vis-003 */ (event) => event.segs.map(/** implements:REQ-CE-Vis-003 */ (seg) => seg.utf8).join(""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return transcript;
}
