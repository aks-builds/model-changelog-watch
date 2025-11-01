// Optional thin wrapper for fetching provider spec pages over the network.
// Intentionally NOT covered by tests and NOT used by core diff/changelog
// logic, which only ever operates on local JSON fixture/spec files.

export async function fetchSpec(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed for ${url}: ${res.status}`);
  return res.json();
}

export async function fetchAll(sources) {
  const results = {};
  for (const [provider, url] of Object.entries(sources)) {
    results[provider] = await fetchSpec(url);
  }
  return results;
}
