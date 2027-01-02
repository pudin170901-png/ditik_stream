import type { AllOverlayType, CoreOverlayType, OverlayTemplateMeta } from "../types";

/**
 * REGISTRY TEMPLATE OVERLAY MODULAR
 * -------------------------------------------------------------------
 * Untuk menambahkan template baru di masa depan:
 * 1. Tambahkan file template di vps-overlays/templates/<type>/template-N.js
 * 2. Tambahkan 1 objek ke array templates di bawah ini
 * 3. Tambahkan case render preview di OverlayPreviewCanvas.tsx
 * Tidak perlu mengubah router, halaman utama, atau struktur API!
 */

export interface OverlayCategoryDefinition {
  key: CoreOverlayType;
  label: string;
  shortDesc: string;
  templates: OverlayTemplateMeta[];
  samplePayload: Record<string, unknown>;
}

export const CORE_OVERLAYS: OverlayCategoryDefinition[] = [
  {
    key: "chat",
    label: "Chat",
    shortDesc: "Tampilkan komentar penonton secara real-time",
    templates: [
      {
        id: "template-1",
        name: "Neon Glass Stream",
        description: "Kartu kaca transparan dengan aksen garis cyan modern",
        badge: "Chat #1",
        accent: "#22d3ee",
      },
      {
        id: "template-2",
        name: "Cyber Bubble Pop",
        description: "Gelembung chat gradien ungu-pink dinamis dengan animasi pop",
        badge: "Chat #2",
        accent: "#ec4899",
      },
      {
        id: "template-3",
        name: "Single Pop-Up Spotlight",
        description: "Hanya tampil 1 chat terbaru bergaya pop-up neon + progress bar lalu otomatis menghilang",
        badge: "Pop-Up",
        accent: "#38bdf8",
      },
      {
        id: "template-4",
        name: "Slide & Elastic Bounce",
        description: "Pop-up 1 chat terbaru bergaya kartu folder hitam dengan animasi Slide & Elastic Bounce + Shine lalu otomatis menghilang",
        badge: "Pop-Up",
        accent: "#d1fe01",
      },
      {
        id: "template-5",
        name: "Baltic Slate & Seafoam",
        description: "Pop-up 1 chat terbaru dengan tab nama slate gelap di atas gelembung seafoam & avatar orb bulat lalu otomatis menghilang",
        badge: "Pop-Up",
        accent: "#d2e6e3",
      },
      {
        id: "template-6",
        name: "Matte Basalt & Soft Butter",
        description: "Pop-up 1 chat terbaru dengan latar gradien basalt memudar & avatar orb soft butter lalu otomatis menghilang",
        badge: "Pop-Up",
        accent: "#ece7cf",
      },
      {
        id: "template-7",
        name: "Top-Rule & Ribbon Tail",
        description: "Pop-up 1 chat terbaru dengan garis aksen biru di atas, gradasi kaca biru gelap & avatar bulat",
        badge: "Pop-Up",
        accent: "#4f85ef",
      },
      {
        id: "template-8",
        name: "Floating Tab & Bookmark",
        description: "Pop-up 1 chat terbaru dengan tab nama pil biru mengambang di atas gelembung kaca biru gelap",
        badge: "Pop-Up",
        accent: "#1e74bd",
      },
    ],
    samplePayload: {
      user: "Nadia Pratama",
      comment: "Halo kak! Keren banget overlay DiTik-nya 🔥✨",
    },
  },
  {
    key: "join",
    label: "Join",
    shortDesc: "Sambut penonton baru yang masuk ke room LIVE",
    templates: [
      {
        id: "template-1",
        name: "Slide Welcome Pill",
        description: "Kapsul kaca ramping dengan animasi slide masuk halus",
        badge: "Join #1",
        accent: "#22d3ee",
      },
      {
        id: "template-2",
        name: "Aurora Arrival Banner",
        description: "Banner gradien biru-ungu bercahaya saat penonton bergabung",
        badge: "Join #2",
        accent: "#8b5cf6",
      },
      {
        id: "template-4",
        name: "Cyber Shutter & Bar Slide",
        description: "Pop-up kartu notch bergaya cyber dengan avatar penuh, username vertikal #d1fe01, & animasi shutter + bar slide",
        badge: "Pop-Up",
        accent: "#d1fe01",
      },
      {
        id: "template-5",
        name: "Baltic Slate & Seafoam",
        description: "Pop-up 1 penonton baru bergaya pil slate ramping sudut asimetris dengan avatar orb seafoam & label +1 lalu otomatis menghilang",
        badge: "Pop-Up",
        accent: "#d2e6e3",
      },
      {
        id: "template-6",
        name: "Matte Basalt & Soft Butter",
        description: "Pop-up 1 penonton baru bergaya tag basalt sudut siku dengan garis atas-kanan soft butter & avatar orb bulat",
        badge: "Pop-Up",
        accent: "#ece7cf",
      },
      {
        id: "template-7",
        name: "Top-Rule & Ribbon Tail",
        description: "Pop-up 1 penonton baru dengan cincin avatar biru & pita ekor kanan transparan",
        badge: "Pop-Up",
        accent: "#4f85ef",
      },
      {
        id: "template-8",
        name: "Floating Tab & Bookmark",
        description: "Pop-up 1 penonton baru bergaya pita bookmark biru dengan potongan ekor V & avatar bulat",
        badge: "Pop-Up",
        accent: "#1e74bd",
      },
    ],
    samplePayload: {
      user: "Rizky Ramadhan",
    },
  },
  {
    key: "gift",
    label: "Gift",
    shortDesc: "Notifikasi megah saat penonton mengirim gift",
    templates: [
      {
        id: "template-1",
        name: "Royal Spotlight Burst",
        description: "Kartu emas mewah dengan sorotan jumlah combo gift",
        badge: "Gift #1",
        accent: "#f59e0b",
      },
      {
        id: "template-2",
        name: "Holographic Combo Card",
        description: "Efek gradien holografik cerah lengkap dengan total koin",
        badge: "Gift #2",
        accent: "#ec4899",
      },
      {
        id: "template-5",
        name: "Baltic Slate & Seafoam",
        description: "Pop-up gift tanpa frame dengan watermark combo besar, avatar orb seafoam, ikon kado & efek kilau halus",
        badge: "Pop-Up",
        accent: "#d2e6e3",
      },
      {
        id: "template-6",
        name: "Matte Basalt & Soft Butter",
        description: "Pop-up gift tanpa frame dengan avatar orb soft butter, equalizer bar bergelombang & ikon kado minimalis",
        badge: "Pop-Up",
        accent: "#ece7cf",
      },
      {
        id: "template-7",
        name: "Top-Rule & Ribbon Tail",
        description: "Pop-up gift tanpa frame dengan avatar heksagonal gradien biru, efek glow & gerak melayang halus",
        badge: "Pop-Up",
        accent: "#4f85ef",
      },
      {
        id: "template-8",
        name: "Floating Tab & Bookmark",
        description: "Pop-up gift tanpa frame dengan avatar bulat gradien biru, equalizer bar berdenyut & ikon kado",
        badge: "Pop-Up",
        accent: "#1e74bd",
      },
    ],
    samplePayload: {
      user: "Sultan_Arga",
      giftName: "Galaxy",
      repeatCount: 3,
      diamonds: 3000,
    },
  },
  {
    key: "tap",
    label: "Tap Layar",
    shortDesc: "Efek animasi like & tap layar penonton",
    templates: [
      {
        id: "template-1",
        name: "Floating Heart Pulse",
        description: "Gelembung hati melayang lembut setiap kali penonton tap layar",
        badge: "Tap #1",
        accent: "#f43f5e",
      },
      {
        id: "template-2",
        name: "Combo Counter Surge",
        description: "Kartu penghitung combo tap layar dengan efek pop energik",
        badge: "Tap #2",
        accent: "#fb7185",
      },
    ],
    samplePayload: {
      user: "Dinda_Ayu",
      likeCount: 25,
      totalLikeCount: 14820,
    },
  },
  {
    key: "share",
    label: "Share",
    shortDesc: "Apresiasi penonton yang membagikan siaran LIVE",
    templates: [
      {
        id: "template-1",
        name: "Viral Share Ribbon",
        description: "Pita kaca hijau zamrud dengan animasi slide bersih",
        badge: "Share #1",
        accent: "#10b981",
      },
      {
        id: "template-2",
        name: "Pulse Broadcast Toast",
        description: "Kapsul gradien emerald-cyan bergaya notifikasi siaran",
        badge: "Share #2",
        accent: "#06b6d4",
      },
    ],
    samplePayload: {
      user: "Fajar_Gaming",
    },
  },
  {
    key: "follow",
    label: "Follow",
    shortDesc: "Alert spesial setiap ada follower baru",
    templates: [
      {
        id: "template-1",
        name: "Creator Badge Alert",
        description: "Kartu badge ungu elegan untuk menyambut follower baru",
        badge: "Follow #1",
        accent: "#a855f7",
      },
      {
        id: "template-2",
        name: "Neon Ribbon Follow",
        description: "Banner gradien violet-magenta cerah dengan efek slide",
        badge: "Follow #2",
        accent: "#ec4899",
      },
    ],
    samplePayload: {
      user: "Siti_Nurhaliza99",
    },
  },
  {
    key: "top_like",
    label: "Top Like",
    shortDesc: "Klasemen penonton dengan tap layar terbanyak",
    templates: [
      {
        id: "template-1",
        name: "Podium Leaderboard",
        description: "Papan klasemen 5 besar lengkap dengan medali & avatar",
        badge: "Top Like #1",
        accent: "#fb7185",
      },
      {
        id: "template-2",
        name: "Compact Glass Rank",
        description: "Kartu peringkat horizontal 3 besar yang ringkas untuk layar",
        badge: "Top Like #2",
        accent: "#f97316",
      },
    ],
    samplePayload: {
      leaders: [
        { user: "Dinda_Ayu", total: 4250 },
        { user: "Bima_Sakti", total: 3180 },
        { user: "Nadia Pratama", total: 2490 },
      ],
    },
  },
  {
    key: "top_gift",
    label: "Top Gift",
    shortDesc: "Klasemen sultan pemberi gift terbanyak",
    templates: [
      {
        id: "template-1",
        name: "Golden Crown Board",
        description: "Papan peringkat VIP emas dengan mahkota untuk Top Gifter",
        badge: "Top Gift #1",
        accent: "#fbbf24",
      },
      {
        id: "template-2",
        name: "Neon VIP Gifters",
        description: "Lencana horizontal VIP emas cerah untuk 3 sultan teratas",
        badge: "Top Gift #2",
        accent: "#eab308",
      },
    ],
    samplePayload: {
      leaders: [
        { user: "Sultan_Arga", total: 12500 },
        { user: "Raja_Koin", total: 7800 },
        { user: "Kevin_ID", total: 4200 },
      ],
    },
  },
];

export const RUNNING_TEXT_TEMPLATES: OverlayTemplateMeta[] = [
  {
    id: "template-1",
    name: "Running Text Berjalan",
    description: "Teks berjalan horizontal (marquee) secara terus menerus dan mulus",
    badge: "Marquee",
    accent: "#22d3ee",
  },
  {
    id: "template-2",
    name: "Fade Bergantian (Koma)",
    description: "Setiap kalimat dipisah koma (,) akan tampil bergantian dengan efek fade",
    badge: "Fade Swap",
    accent: "#a855f7",
  },
  {
    id: "template-3",
    name: "3D Cinema Reveal",
    description: "Animasi huruf 3D sinematik muncul dari kedalaman & bergantian otomatis (pisah koma)",
    badge: "3D Cinema",
    accent: "#facc15",
  },
  {
    id: "template-4",
    name: "3D FLIP",
    description: "Animasi flip 3D horizontal transparan putih & lime neon bergantian otomatis (pisah koma)",
    badge: "3D Flip",
    accent: "#C6FF34",
  },
  {
    id: "template-5",
    name: "3D Flip Headline",
    description: "Headline putih 3D Flip tanpa frame & background dengan indikator garis merah NEXT kalimat berikutnya (pisah koma)",
    badge: "3D Flip",
    accent: "#ef4444",
  },
  {
    id: "template-6",
    name: "Wave Bounce Marquee",
    description: "Teks berjalan bergelombang (wave bounce) tanpa frame & background dengan aksen putih tipis & rose bold (pisah koma)",
    badge: "Marquee",
    accent: "#fb7185",
  },
  {
    id: "template-7",
    name: "Kinetic Stack Cycle",
    description: "Tumpukan teks kinetik transparan dengan outline putih, aksen italic oranye & garis tumbuh (pisah koma)",
    badge: "Kinetic",
    accent: "#f58220",
  },
];

export const MUSIC_REQUEST_TEMPLATES: OverlayTemplateMeta[] = [
  {
    id: "template-1",
    name: "Vinyl Neon Player",
    description: "Piringan vinyl berputar + equalizer animasi & info peminta lagu",
    badge: "Vinyl",
    accent: "#22d3ee",
  },
  {
    id: "template-2",
    name: "Minimalist Glass Bar",
    description: "Bar musik kapsul ramping elegan untuk sudut layar LIVE",
    badge: "Compact",
    accent: "#f43f5e",
  },
  {
    id: "template-6",
    name: "Frameless Cinema Title",
    description: "Judul sinematik Matte Basalt & Soft Butter tanpa frame dengan equalizer minimalis & garis tipis",
    badge: "Cinema",
    accent: "#F3E5AB",
  },
  {
    id: "template-7",
    name: "Ribbon Tail Orb",
    description: "Piringan vinyl berputar & pita ekor biru gradien dengan animasi judul kata demi kata dan equalizer",
    badge: "Ribbon",
    accent: "#4f85ef",
  },
];

export const MUSIC_LYRIC_TEMPLATES: OverlayTemplateMeta[] = [
  {
    id: "template-1",
    name: "Minimalist Synced Lyric",
    description: "Lirik berjalan minimalis transparan dengan animasi halus sinkron otomatis dengan Music Request",
    badge: "Minimalis",
    accent: "#22d3ee",
  },
  {
    id: "template-2",
    name: "3D Split Ribbon Kinetic",
    description: "Dua pita lirik 3D Electric Lime (#d1fe01) dengan animasi split masuk-keluar, kilatan cahaya & progress bar",
    badge: "3D Ribbon",
    accent: "#d1fe01",
  },
  {
    id: "template-3",
    name: "Interlock Brutalist",
    description: "Tipografi Swiss-Brutalist Electric Lime (#d1fe01) & Putih tanpa bingkai, kata vertikal, cincin outline & animasi staggered",
    badge: "Brutalist",
    accent: "#d1fe01",
  },
  {
    id: "template-6",
    name: "Frameless Word-Drift",
    description: "Lirik kata demi kata Matte Basalt & Soft Butter (#F3E5AB) tanpa frame dengan animasi drift halus, garis tumbuh & preview baris berikutnya",
    badge: "Word-Drift",
    accent: "#F3E5AB",
  },
  {
    id: "template-7",
    name: "Vertical Poetic Column",
    description: "Lirik kolom vertikal puitis tanpa frame dengan susunan kata zig-zag kiri-kanan & aksen biru #4f85ef",
    badge: "Poetic",
    accent: "#4f85ef",
  },
];

export const AUTO_CAPTION_TEMPLATES: OverlayTemplateMeta[] = [
  {
    id: "template-1",
    name: "Live Subtitle Stream",
    description: "Subtitle kaca gelap dengan keterbacaan tinggi untuk percakapan & musik",
    badge: "Subtitle",
    accent: "#22d3ee",
  },
  {
    id: "template-2",
    name: "Podcast Highlight Bar",
    description: "Bar highlight gradien modern bergaya siaran podcast profesional",
    badge: "Podcast",
    accent: "#6366f1",
  },
  {
    id: "template-3",
    name: "3D Kinetic Transparent",
    description: "Teks 3D keren tanpa background kotak — sekali bicara sekali tampil tanpa pengulangan kata",
    badge: "3D",
    accent: "#38bdf8",
  },
  {
    id: "template-4",
    name: "Street-Art Graffiti 3D",
    description: "Mural bata hitam neon Lime (#C6FF34) & Violet (#7F3AED), mahkota, spray paint, dripping & waveform",
    badge: "Graffiti",
    accent: "#C6FF34",
  },
  {
    id: "template-5",
    name: "Iridescent Holo 3D (Transparent)",
    description: "Kaca krom holografik pastel, aksen coral-peach, pita pearlescent & ikon 3D tanpa background",
    badge: "Holo 3D",
    accent: "#d8b4fe",
  },
  {
    id: "template-6",
    name: "Komik Boing 3D",
    description: "Retro Comic Pop-Art miring, ledakan aksi BOING!, halftone kuning-merah, awan komik & tanpa background",
    badge: "Komik 3D",
    accent: "#FFD700",
  },
  {
    id: "template-7",
    name: "Stiker Vinyl 3D",
    description: "Stiker die-cut glossy border putih tebal, warna solid mencolok, sudut mengelupas (peel & stick) & transparan",
    badge: "Vinyl 3D",
    accent: "#FF2E63",
  },
  {
    id: "template-8",
    name: "Api Komedi 3D",
    description: "Lidah api kartun lucu menyala ceria (#FFE600 → #FF2A2A), micro-shake reaksi heboh & transparan",
    badge: "Api 3D",
    accent: "#FF7A00",
  },
  {
    id: "template-9",
    name: "Kinetic Action Glitch 3D",
    description: "Tipografi 3D miring perspektif Silver & Lime (#D1FF00) dengan efek snap glitch bayangan ganda & transparan",
    badge: "Glitch 3D",
    accent: "#D1FF00",
  },
];

export function getOverlayByKey(key: CoreOverlayType): OverlayCategoryDefinition {
  return CORE_OVERLAYS.find((o) => o.key === key) || CORE_OVERLAYS[0];
}

export function getDefaultTemplateFor(type: AllOverlayType): string {
  return "template-1";
}
