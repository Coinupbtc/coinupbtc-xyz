# coinupbtc.xyz · The Lab

![coinupbtc.xyz homepage](docs/screenshots/hero.webp)

Source for **[coinupbtc.xyz](https://coinupbtc.xyz/)**: browser toys, the **[Local AI Studio](https://coinupbtc.xyz/studio/)** (films, 2.7K stills, and original music rendered locally on home NVIDIA DGX Sparks), and six measured interactive instruments. The hiring homepage is **[coinupbtc.com](https://coinupbtc.com/)** ([repo](https://github.com/Coinupbtc/Coinupbtc.github.io)).

## The bench (6 interactive demos)

| | Page | What it shows |
|---|---|---|
| 01 | [`demos/render-cost.html`](demos/render-cost.html) | A render bug where selecting one row rebuilt every row (`13 s → 7.5 ms`), **timed live in your browser**. |
| 02 | [`demos/spec-decode.html`](demos/spec-decode.html) | Speculative decoding (`34.33 → 74.48 tok/s`): draft length vs. verify speedup. |
| 03 | [`demos/memory-pack.html`](demos/memory-pack.html) | Pick 1–3 DGX Sparks and models to pack; watch each 121 GiB machine fill. |
| 04 | [`demos/context-carry.html`](demos/context-carry.html) | Watch old tool output accumulate step by step (`50.8%` of reads, `54×` per token), then clear it. |
| 05 | [`demos/lean-audit.html`](demos/lean-audit.html) | Interactive token-stream waste dashboard backed by [leanaudit](https://github.com/Coinupbtc/lean-ai). |
| 06 | [`demos/moire.html`](demos/moire.html) | Two grids that almost agree: a 1% spacing shift produces a large vernier interference shift. |

Two older demos remain online off the main bench: the [fee-band router](https://coinupbtc.xyz/demos/mempool.html) and [Host](https://coinupbtc.xyz/demos/host/).

## Write-ups

- [Lean AI](notes/lean-ai.html) — a waste walk through four months of Hermes Agent (7.6B tokens read to write 36M).
- [Hermes Agent on two DGX Sparks](notes/hermes-agent-two-sparks.html) — four months running locally, three upstream fixes, four lessons.
- [A 90-second stall, fixed](notes/prefill-interleave.html) — prefill interleave bug reported and patched upstream (`90 s → 1.3 s`).

## Rules these pages follow

- **Zero frameworks, zero tracking.** Static HTML/CSS/JS; no analytics, cookies, or build step.
- **Measured, not asserted.** Timing demos measure your actual browser; hardware figures link to their public logs.
- **Motion is optional.** Canvas animations and transitions pause under `prefers-reduced-motion`.
- **One look with coinupbtc.com.** `assets/lab.css` shares light and dark tokens and `localStorage` theme preference.
- **Clean staging deploy.** `.github/workflows/pages.yml` publishes only public site files (`index.html`, `404.html`, `assets/`, `demos/`, `notes/`, `sitemap.xml`, `robots.txt`).

## Run it locally

```bash
git clone https://github.com/Coinupbtc/coinupbtc-xyz.git
cd coinupbtc-xyz && ./setup.sh
```

Or open `index.html` directly; every page works locally (Host needs a static server).

## Contact

Pseudonymous: no real name, employer, phone or street address.
[GitHub](https://github.com/Coinupbtc) · [X @coinupbtc](https://x.com/coinupbtc) · coinupbtc@gmail.com
