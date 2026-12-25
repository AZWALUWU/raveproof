# Raveproof Content Studio (`videos/studio/`)

Studio konten **manual-only**: tidak ada jadwal otomatis, tidak ada Task Scheduler, tidak ada auto-start. Semua proses dijalankan oleh admin lewat CLI atau dashboard (dengan admin key). Satu run harian:

0. **Deep research** — 4 dossier (1 per artikel blog) dibuat lebih dulu: autocomplete Google, hasil YouTube + deskripsi penuh + hashtag, analisis caption/hook, sintesis + laporan sumber.
1. **Blog SEO** — 4 artikel/hari dari 4 topik berbeda; disimpan sebagai antrean pending. Publikasi dilakukan satu per satu lewat `tick`, minimal **4 jam** setelah publikasi sebelumnya (slot 07:00, 11:00, 15:00, 19:00 WIB).
2. **8 video/hari** — 4 video per akun × 2 akun (`raveproof`, `proof-lab`), 1080×1920, voiceover (edge-tts) + musik, dirender lewat `videos/tools/render-dom.mjs`. Caption dan hashtag per platform berasal dari riset.
3. **Queue posting** — tiap video dijadwalkan ke YouTube Shorts, TikTok, Instagram Reels (default **dry-run**); diproses saat admin menjalankan `tick`.
4. **Auto-fix** — job gagal dicatat, di-retry, dan fixer agent (`opencode run`) dipanggil untuk memperbaiki akar masalah.

## Perintah

```bash
node videos/studio/cli.mjs run --dry            # riset 4 topik -> 4 blog pending + 8 video -> queue -> tick
node videos/studio/cli.mjs research --date 2026-12-26 --force   # 4 dossier riset (satu per artikel)
node videos/studio/cli.mjs blog --date 2026-12-26 --force       # generate 4 artikel/hari ke antrean pending
node videos/studio/cli.mjs tick --dry           # publish blog yang jatuh tempo + proses post sosial due
node videos/studio/cli.mjs videos --date 2026-12-26 --limit 1 --account raveproof
node videos/studio/cli.mjs retry                # regenerate video gagal/hilang + tick
node videos/studio/cli.mjs watch                # progres live di terminal
node videos/studio/cli.mjs watch --once         # snapshot progres sekali
node videos/studio/cli.mjs watch --follow --interval 1000   # tunggu run berikutnya lalu ikuti
node videos/studio/cli.mjs dashboard --port 4592  # status lokal + start manual khusus admin (key tampil di terminal)
node videos/studio/cli.mjs status
node videos/studio/cli.mjs providers            # cek env kredensial yang sudah ada
node videos/studio/cli.mjs selftest             # 28 self-check (node:test)
STUDIO_NO_AI=1 node videos/studio/cli.mjs run --dry   # paksa mode deterministik tanpa opencode
```

Opsi penting: `--date YYYY-MM-DD`, `--force`, `--limit N`, `--account <id>`, `--live` / `--dry`. `npm run studio -- <perintah>` juga bisa.

## Tidak ada jadwal otomatis (manual-only)

- Task Scheduler Windows (`RaveproofStudio-Daily`, `RaveproofStudio-PostTick`) **sudah dihapus**; file `schedule.ps1`, `run-daily.ps1`, `run-tick.ps1` sudah tidak ada. Studio tidak mendaftarkan startup/login item apa pun.
- Produksi konten: admin menjalankan `cli run` (atau per tahap: `research`, `blog`, `videos`).
- Publikasi: admin menjalankan `cli tick`. `tick` memproses (a) blog yang `scheduledAt`-nya sudah lewat dan (b) post sosial yang jatuh tempo. `cli run` juga menjalankan tick di akhir sebagai tahap terakhir.
- **Blog 4/hari dengan jeda 4 jam**: `state/blog-queue.json` menyimpan 4 entri/hari dengan slot 07:00 / 11:00 / 15:00 / 19:00 WIB (`daily.blogPosts: 4`, `blog.startHour: 7`, `blog.intervalHours: 4`). `publishDueBlogs` mempublikasikan **maksimal satu artikel per tick** dan tidak pernah lebih cepat dari 4 jam sejak publikasi terakhir. Bila beberapa artikel sudah lewat jadwal (mis. admin lama tidak tick), yang tertua dipublikasikan sekarang dan sisanya digeser berurutan ke +4 jam, +8 jam, dst. Jika admin tick tepat waktu, jadwal asli 4 jam-an terpakai.
- **Video/sosial**: 8 video × 3 platform punya `scheduledAt` masing-masing; `tick` memproses semua post sosial yang sudah due (dry-run default). Karena tidak ada scheduler, post baru terkirim saat admin menjalankan `tick`.
- **Deploy blog**: `publishDueBlogs` menulis halaman live ke `src/public/blog/<slug>/` + update index, `sitemap.xml`, `robots.txt`. Agar tampil di Worker, deploy manual: `npm run deploy` (atau `cli blog --deploy` yang build+deploy).

## Auto-fix — cara kerja

`lib/fix.mjs` (`withAutofix`) membungkus setiap job blog dan setiap produksi video:

1. **Sumber error yang ditangkap**: exception/exit non-zero dari job — mis. `render-dom.mjs` gagal (ffmpeg/x264), error file/IO, validasi/draft blog gagal, atau error tak terduga di dalam fungsi job. Error dari jaringan/AI/TTS ditangani lebih dulu oleh fallback masing-masing tahap (lihat di bawah).
2. **Pencatatan**: setiap kegagalan menulis `logs/fix-<label>-<timestamp>.json` berisi `label`, `attempt`, `attempts`, `error` (stack, maks 2.500 char), `context` (id video, sumber script, path output; maks 3.500 char), dan catatan fixer. Event `job.failed` masuk `logs/studio.log`; job yang sedang tampil di `watch`/dashboard berubah menjadi `retry N: <pesan error>`.
3. **Pemanggilan fixer**: sebelum attempt berikutnya, `requestFix` menjalankan `opencode run` dengan prompt yang memuat error + konteks dan aturan: hanya edit `videos/studio/` (atau `videos/tools/` bila renderer rusak), jangan ubah kredensial/config rahasia, jangan hapus konten user, jangan jalankan perintah destruktif. Output fixer disimpan ke file log yang sama (`called`, `note`).
4. **Retry**: job dijalankan ulang sampai `ai.maxFixAttempts` (default 2). Bila tetap gagal, job masuk `failed`, video tetap belum `ready`, dan `run`/`retry` berikutnya mencoba lagi.
5. **Fallback deterministik (sebelum/selain AI)**:
   - Render paralel gagal x264 → otomatis retry dengan `workers=1` (`video.renderFallback`), baru bila masih gagal dianggap error job.
   - TTS gagal per baris → durasi scene diestimasi, video tetap dirender dengan musik (tanpa suara di scene itu).
   - AI tidak tersedia/JSON tidak valid → blog & script memakai bank deterministik + riset; riset jaringan gagal sebagian → lanjut dengan data yang masuk (`errors` dicatat); sintesis AI gagal → sintesis deterministik.
   - Post sosial gagal → status queue `failed` setelah `posting.maxAttempts` (3), bukan patch kode otomatis.
6. **Batasan**: auto-fix tidak "melihat" layar atau log runtime secara live; ia bereaksi pada exception/exit code. Bila `opencode run` tidak terhubung (saat ini provider CLI menolak koneksi), fixer tidak bisa mem-patch kode — pipeline hanya mencatat error + retry + fallback. Lock collision (`exit 2`) bukan error dan tidak memicu fixer. Perbaikan kode oleh fixer tetap perlu direview manusia.

## Guardrails, brand & content bank (snapshot dari Marketing OS lama)

Folder `marketing/` sudah dihapus. Bagian yang berguna sudah disalin ke `videos/studio/data/` sehingga studio berdiri sendiri:

- `data/facts.json` — fakta produk terverifikasi, beta statement, rencana harga, demo brands, dan red claims (snapshot fact-sheet 2026-12-25).
- `data/brand.json` — voice/tone, kata yang dihindari, aturan gaya, palet & font (snapshot brand kit).
- `data/social-hooks.json` — hook per platform dari social library + campaign lines.
- `data/topics.json` — 6 ide video per akun + **18 topik blog** (12 lama + 6 topik dari draft blog lama: agency proof kit, anatomy, cookieless analytics, embed wall, ask scripts, local business).

`lib/guardrails.mjs` memakai data itu:
- `scanClaims(text)` memindai klaim terlarang (free forever, trusted-by count, GDPR/CCPA compliant, unlimited plan, guaranteed outcome, multiplier, replacement claim, billing date, dll.) dengan pengecualian negasi. Dipakai di gate blog (`validatePost`), validasi script video (`validateScript`), dan prompt AI.
- `guardrailPrompt()` menyuntikkan voice brand + verified facts + red claims ke prompt riset, blog, dan video; prompt blog/video memakai hook bank sebagai referensi gaya.
- Palet blog (`blogPageHtml`) memakai token brand: paper `#F7EFE5`, ink `#130E1A`, coral `#FF3D6E` → tangerine `#FF8A3D`.

`lib/utm.mjs` mengadaptasi UTM builder + taksonomi measurement lama: setiap queue entry membawa `payload.trackedLink` (`utm_source`, `utm_medium` sesuai platform, `utm_campaign=<tanggal>-<slug>`, `utm_content=<videoId>`); adapter YouTube menambahkan link itu ke deskripsi.

`ai.blogAgent` dan `ai.videoAgent` opsional: bila diisi nama agent OpenCode yang tersedia, `opencode run` dipanggil dengan `--agent <nama>`. Default kosong karena folder `.opencode` sudah ikut dihapus.

Catatan: `data/facts.json`, `data/brand.json`, dan `data/social-hooks.json` adalah snapshot; update manual di folder `data/` bila fakta produk/brand berubah.

## Deep research (4 dossier per hari)

- Topik harian: 4 topik berurutan dari 18 topik di `data/topics.json` (`topicForSlot`), rotasi bergilir tiap hari.
- Tiap slot punya dossier sendiri: `state/research/<tanggal>.json` (slot 0, juga dipakai video) dan `state/research/<tanggal>-b2..b4.json`; laporan manusiawi di `research/<tanggal>.md` / `research/<tanggal>-bN.md`.
- Isi: autocomplete Google (~37–45 query per dossier, difilter relevansi), YouTube 6–8 pencarian → 30 video + 6 deskripsi penuh, analisis pola judul/hook, ranking hashtag per platform per akun (bukti dari deskripsi YouTube, seed tag akun, autocomplete, turunan keyword), sintesis AI atau deterministik.
- Biaya waktu: ±10–25 detik per dossier (paralel per tahap), jadi 4 dossier ±40–90 detik. Cache dipakai ulang pada run tanggal yang sama.

## Blog SEO

- 4 artikel/hari dibuat ke antrean pending (`state/blog-queue.json`) + HTML pending di `videos/studio/blog/pending/<date>-bN.html` + draft Markdown di `videos/studio/blog/`.
- Gate SEO: title 20–70, meta 70–165, keyword di title/meta/150 kata pertama/H2, min 3 H2, min 3 FAQ, min 2 link, min 700 kata, blokir klaim terlarang via `scanClaims` (guardrails) + palet brand.
- Saat dipublikasikan (`tick`): halaman live ditulis ke `src/public/blog/<slug>/index.html` (canonical, OG/Twitter, JSON-LD Article + FAQPage + Breadcrumb), lalu `src/public/blog/index.html`, `src/public/sitemap.xml`, `src/public/robots.txt` diperbarui dari daftar artikel yang sudah publish (`state/blog.json`). Artikel pending tidak muncul di index/sitemap.

## Produksi video & queue

- 2 akun: `raveproof` dan `proof-lab`; 4 video/hari masing-masing.
- Script: AI dengan digest riset + guardrails brand atau bank deterministik; caption/hashtag per platform dari riset; caption platform memakai hook bank (`social-hooks.json`); metadata `captionsByPlatform`, `hashtagsByPlatform`, `researchDate`.
- Render: 1080×1920, fps/subframes/workers dari config; QC `ffprobe` (resolusi, durasi, audio, ukuran). Video `ready` tersimpan di `state/videos.json` dan dilewati saat run ulang.
- Queue post: 1 video × 3 platform (YouTube Shorts `#shorts`, TikTok, Instagram Reels), waktu tersebar 07:00–22:00 WIB dengan offset platform. Default dry-run (ledger `state/ledger.jsonl`); live butuh kredensial:

| Platform | Env | Catatan |
| --- | --- | --- |
| YouTube Shorts | `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN` | kuota default ~6 upload/hari/project |
| TikTok | `TIKTOK_ACCESS_TOKEN` | sebelum audit dibatasi `SELF_ONLY` |
| Instagram Reels | `IG_USER_ID`, `IG_ACCESS_TOKEN`, `PUBLIC_MEDIA_BASE_URL` | butuh URL video publik |

Adapter live tersedia tetapi belum diuji dengan kredensial asli.

## Progress real-time

- `state/progress.json`: tahapan run, persen per tahap & overall, job video, event terakhir. `state/tick-progress.json`: tick terakhir. `tick` standalone menulis file sendiri agar tidak menimpa laporan run.
- `cli watch` (terminal) dan `cli dashboard` (`http://127.0.0.1:4592`, refresh 1 detik via `/api/progress`) menampilkan overall bar, tahapan, kartu job video, tick, queue, log event. Persen render diambil live dari stdout `render-dom.mjs` (`render frame 210/600 (35%)`).
- Dashboard punya panel **Admin — mulai manual**: admin key acak ditampilkan sekali di terminal saat dashboard start (atau env `STUDIO_ADMIN_KEY`). Tombol start → `POST /api/start` header `x-studio-admin-key`; key salah `401`, ada proses aktif `409`; start sah menjalankan `cli run` detached ke `logs/manual-run.log`. Tidak ada auto-start.

## Lock, resume & tick

- `state/studio.lock` (PID + heartbeat 5 detik) diambil sebelum `run`/`research`/`blog`/`videos`/`retry`. Bila proses lain aktif, perintah baru ditolak **exit 2** tanpa menulis progress/state; proses lama lanjut sampai selesai.
- Lock stale (PID mati / heartbeat >10 menit) diambil alih; progres lama diarsipkan ke `state/runs/<runId>.json` (`interrupted`); run baru melanjutkan item yang belum selesai (riset cache, blog pending/published dilewati, video ready dilewati, queue idempoten). Render video yang terputus diulang dari awal.
- `tick` standalone mengecek lock utama: bila run utama aktif → tick **ditunda** (`tick-progress.json` = `skipped`, exit 0, queue tidak disentuh). Dua tick bersamaan dicegah `state/tick.lock`. Karena manual-only, tick berikutnya adalah saat admin menjalankannya lagi.

## Notifikasi

- Akhir run (`run`/`research`/`blog`/`videos`/`retry`) dan tick gagal: tulis `logs/notifications.log`, balon notifikasi desktop Windows, dan opsional webhook (`notifications.webhookUrl` atau env `STUDIO_WEBHOOK_URL`) untuk Slack/Discord/Zapier/relay email. Atur `notifications.desktop`, `notifyOnSuccess`, `notifyOnFailure`. Email langsung tidak dikirim (tidak ada SMTP).

## Konfigurasi (`config.json`)

- `accounts` — 2 akun (`raveproof`, `proof-lab`): `id`, `name`, `handle`, `accent`, `platforms`.
- `daily` — `videosPerAccount: 4`, `blogPosts: 4`.
- `blog` — `enabled`, `publishToSite`, `minWords: 700`, `startHour: 7`, `intervalHours: 4`.
- `posting` — `live: false`, `windowStartHour`, `windowEndHour`, `accountOffsetMinutes`, `platformDelayMinutes`, `privacy`.
- `research` — `enabled`, `timeoutMs`, per akun `seeds` + `baseHashtags`.
- `render` — `fps`, `subframes`, `workers`, `minDuration`, `maxDuration`.
- `ai` - `enabled`, `command: "opencode"`, `timeoutMs`, `maxFixAttempts`, `blogAgent`, `videoAgent` (opsional, default kosong).
- `notifications` — `desktop`, `webhookUrl`, `notifyOnSuccess`, `notifyOnFailure`.

## Struktur

```
videos/studio/
  cli.mjs               entry point semua perintah
  config.json           akun, kuota, jadwal antrean, riset, render, AI, notifikasi
  data/topics.json      6 ide video/akun + 18 topik blog (termasuk 6 dari draft marketing)
  data/facts.json       fakta produk + beta + red claims (sinkron fact-sheet)
  data/brand.json       voice, aturan gaya, palet & font (sinkron brand-kit)
  data/social-hooks.json hook per platform (sinkron social.json + campaign lines)
  lib/
    util.mjs            path, date/timezone, JSON store, spawn (+onStdout)
    guardrails.mjs      scanClaims, facts/brand prompt, hook bank
    utm.mjs             UTM builder + taksonomi source/medium/platform
    ai.mjs              opencode run wrapper + JSON extractor
    research.mjs        deep research per slot, sintesis, laporan
    progress.mjs        state/progress.json + tick-progress.json
    progress-view.mjs   render watch + HTML dashboard (panel admin manual start)
    lock.mjs            state/studio.lock + tick.lock, heartbeat, recovery
    notify.mjs          notifikasi desktop + webhook + log
    dashboard.mjs       server lokal: /api/progress + POST /api/start (admin key)
    fix.mjs             withAutofix: log error, fixer AI, retry
    blog.mjs            generate 4 artikel/hari, gate SEO, publishDueBlogs (jeda 4 jam)
    videos.mjs          script -> TTS -> HTML -> render -> mix -> QC -> queue
    short-template.mjs  template video 1080x1920
    tts.py              edge-tts per baris + durasi
    queue.mjs           slot video, queue, tick
    providers.mjs       dry-run + adapter YouTube/TikTok/Instagram
  research/<tanggal>*.md laporan riset manusiawi
  tests/studio.test.mjs self-check (28 test)
  state/ output/ work/ logs/ blog/   (generated, diabaikan git; state/runs/ = arsip run terputus)
```

## Batasan

- AI via `opencode run` belum tersambung; konten memakai bank deterministik + riset deterministik, variasi terbatas sampai CLI AI berfungsi. Auto-fix AI juga belum aktif (retry + fallback tetap jalan).
- Riset memakai sumber publik (Google autocomplete + YouTube); volume hashtag TikTok/Instagram tidak tersedia publik sehingga tag platform tersebut diturunkan dari keyword + seed + autocomplete dan bukti dicatat di dossier. Sumber bisa timeout; error dicatat.
- Adapter live YouTube/TikTok/Instagram belum diuji dengan kredensial asli; kuota YouTube default ~6 upload/hari/project; IG butuh URL video publik.
- Blog baru live setelah `tick` mempublikasikan dan situs di-deploy; jadwal 4 jam dihitung dari waktu publikasi aktual saat `tick` dijalankan, bukan timer otomatis.
- Render 8 video berurutan ±10–15 menit di mesin ini; render yang terputus diulang dari awal.
- Dashboard lokal bind `127.0.0.1`, admin key hanya untuk sesi dashboard tersebut; jangan diekspos ke internet. Notifikasi desktop hanya saat sesi Windows aktif.
