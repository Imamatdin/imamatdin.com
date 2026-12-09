import fs from 'node:fs/promises';
import path from 'node:path';

// Only these explicitly curated sources can be downloaded. Cover fetches are
// best-effort: a third-party host cannot prevent the site from building.
export async function cacheLibraryCovers() {
  const manifest = JSON.parse(await fs.readFile(path.join(process.cwd(), 'content/books/cover-sources.json'), 'utf8'));
  const directory = path.join(process.cwd(), 'public/library/covers');
  await Promise.all(Object.entries(manifest).map(async ([slug, entry]) => {
    if (!entry.remote) return;
    const target = path.join(directory, entry.local);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    try {
      try { await fs.access(target); return; } catch {}
      const response = await fetch(entry.remote, { signal: controller.signal, headers: { 'User-Agent': 'imamatdin.com library cover cache' } });
      if (!response.ok || !response.body) throw new Error('HTTP ' + response.status);
      const expected = entry.local.split('.').pop();
      const reader = response.body.getReader();
      const chunks = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > 3 * 1024 * 1024) { await reader.cancel(); throw new Error('cover too large'); }
        chunks.push(Buffer.from(value));
      }
      const image = Buffer.concat(chunks);
      const valid = expected === 'png'
        ? image.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
        : expected === 'webp'
          ? image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP'
          : image[0] === 255 && image[1] === 216 && image[2] === 255;
      if (!valid || image.length < 2048) throw new Error('invalid image');
      // Write only after receiving and checking the entire file.
      await fs.writeFile(target, image);
      console.log('Cached cover:', slug);
    } catch (error) {
      console.warn('Cover cache skipped:', slug, error.message);
    } finally {
      clearTimeout(timeout);
    }
  }));
}
