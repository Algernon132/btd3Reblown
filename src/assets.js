// The art pack contains vector artwork, placement matrices, path keyframes and sound effects.
let art,
  symbols,
  samples,
  audioContext,
  muted = false;
const decoded = {},
  lastSound = {};
const unpack = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
function parseAsset(path, text) {
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new Error("Invalid game data in " + path, { cause });
  }
}
async function readGameFiles() {
  // The optional download embeds these same files in one compressed archive.
  const pack = document.getElementById("pack");
  if (pack) {
    const stream = new Blob([unpack(pack.textContent.trim())])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).json();
  }
  async function read(path, binary = false) {
    const response = await fetch("assets/" + path).catch((cause) => {
      throw new Error("Download failed for " + path, { cause });
    });
    if (!response.ok) throw new Error("HTTP " + response.status + " loading " + path);
    if (!binary) return response.text();
    const bytes = new Uint8Array(await response.arrayBuffer());
    let raw = "";
    for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(raw);
  }
  const manifest = parseAsset("manifest.json", await read("manifest.json"));
  const text = [manifest.symbols, ...manifest.sprites, ...manifest.vectors];
  const binary = [
    ...Object.values(manifest.textures).flat(),
    ...Object.values(manifest.sounds),
    ...manifest.fonts,
  ];
  const files = {};
  await Promise.all(
    [...text, ...binary].map(async (path) => {
      files[path] = await read(path, binary.includes(path));
    }),
  );
  return { manifest, files };
}
// Moving bloons share a placement template. Only their matrix changes on most frames.
function readSprites(manifest, files) {
  const definitions = {};
  for (const path of manifest.sprites) Object.assign(definitions, parseAsset(path, files[path]));
  for (const sprite of Object.values(definitions)) {
    if (!sprite.motion) continue;
    const [id, depth, name, , alpha, ratio, clip] = sprite.placement;
    sprite.frames = sprite.motion.map(
      (matrix, index) =>
        sprite.overrides?.[index] ?? (matrix ? [[id, depth, name, matrix, alpha, ratio, clip]] : []),
    );
    delete sprite.motion;
    delete sprite.overrides;
    delete sprite.placement;
  }
  return definitions;
}
async function loadAssets() {
  const { manifest, files } = await readGameFiles();
  symbols = parseAsset(manifest.symbols, files[manifest.symbols]);
  art = readSprites(manifest, files);
  samples = Object.fromEntries(Object.entries(manifest.sounds).map(([id, path]) => [id, files[path]]));
  for (const path of manifest.vectors) {
    const parts = files[path].split(/<!-- symbol (\d+) -->\n/);
    for (let i = 1; i < parts.length; i += 2) {
      art[parts[i]].catalog = path;
      art[parts[i]].svg = parts[i + 1]
        .trim()
        .replace(
          /{{(texture-\d+)}}/g,
          (_, key) => "data:image/png;base64," + manifest.textures[key].map((name) => files[name]).join(""),
        );
    }
  }
  const [font, heading, body] = manifest.fonts;
  for (const [path, family, weight] of [
    [font, "Lilita", "400"],
    [heading, "Upgrade", "700"],
    [body, "Upgrade", "400"],
  ]) {
    try {
      const face = new FontFace(family, unpack(files[path]), { weight });
      document.fonts.add(await face.load());
    } catch (cause) {
      throw new Error("Could not load font " + path, { cause });
    }
  }
  await Promise.all(
    Object.entries(art).map(async ([id, d]) => {
      if (!d.svg) return;
      const img = new Image();
      const url = URL.createObjectURL(new Blob([d.svg], { type: "image/svg+xml" }));
      try {
        img.src = url;
        await img.decode();
        d.image = img;
        if (d.paths) d.path = new Path2D(d.paths.join(" "));
        delete d.svg;
        delete d.catalog;
      } catch (cause) {
        throw new Error("Could not decode sprite " + id + " in " + d.catalog, { cause });
      } finally {
        URL.revokeObjectURL(url);
      }
    }),
  );
}
function enableAudio() {
  if (muted || !window.AudioContext) return;
  if (!audioContext) {
    audioContext = new AudioContext();
    for (const [id, data] of Object.entries(samples)) {
      audioContext
        .decodeAudioData(unpack(data).buffer)
        .then((b) => (decoded[id] = b))
        .catch(() => {});
    }
  }
  if (audioContext.state === "suspended") audioContext.resume();
}
function playSound(id) {
  if (!id || !audioContext || muted || !decoded[id] || performance.now() - lastSound[id] < 34) return;
  lastSound[id] = performance.now();
  const s = audioContext.createBufferSource(),
    g = audioContext.createGain();
  g.gain.value = 0.39;
  s.buffer = decoded[id];
  s.connect(g);
  g.connect(audioContext.destination);
  s.start();
}
