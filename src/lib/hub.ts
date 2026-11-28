// Dialogue avec Triviae (le hub) : les applications y vivent sous /apps/<identifiant>.
const g = globalThis as typeof globalThis & { __recHub?: { url: string | null; at: number } };

async function ping(url: string): Promise<boolean> {
  try {
    const res = await fetch(`${url}/hub/ping`, { signal: AbortSignal.timeout(700), cache: "no-store" });
    return res.ok && (await res.text()).trim() === "mes-applications";
  } catch {
    return false;
  }
}

/** Adresse du hub (variable HUB_URL, sinon ports 8080 à 8089), ou null s'il est introuvable. */
export async function hubUrl(): Promise<string | null> {
  const cached = g.__recHub;
  if (cached && Date.now() - cached.at < 60_000) return cached.url;
  const fixed = process.env.HUB_URL?.replace(/\/+$/, "");
  const candidates = fixed ? [fixed] : Array.from({ length: 10 }, (_, i) => `http://127.0.0.1:${8080 + i}`);
  let found: string | null = null;
  for (const url of candidates) {
    if (await ping(url)) {
      found = url;
      break;
    }
  }
  g.__recHub = { url: found, at: Date.now() };
  return found;
}
