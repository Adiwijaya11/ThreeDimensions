import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { scoreFuzzyMatch } from '../utils/fuzzySearch';

const QUICK_PROMPTS_ID = [
    'Cari aset gratis',
    'Bedanya .blend & .glb?',
    'Cara bayar QRIS',
    'Rekomendasi populer',
];

const QUICK_PROMPTS_EN = [
    'Find free assets',
    '.blend vs .glb?',
    'How to pay?',
    'Popular models',
];

function SpinningCube3D() {
    const faceBase =
        'absolute inset-0 rounded-[7px] border border-[#7CC0FF]/55 backface-visible flex items-center justify-center shadow-inner';
    return (
        <div
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center"
            style={{ perspective: '260px' }}
        >
            <div className="animate-td-cube-spin relative h-7 w-7 group-hover:[animation-duration:4s]">
                {/* Front (Visor Eyes) */}
                <div
                    className={`${faceBase} bg-[#272D39]/95`}
                    style={{ transform: 'translateZ(14px)' }}
                >
                    <span className="flex items-center gap-1.5 rounded bg-[#181C24] px-1.5 py-1 ring-1 ring-[#458DCC]/60">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7CC0FF] shadow-[0_0_6px_#7CC0FF]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7CC0FF] shadow-[0_0_6px_#7CC0FF]" />
                    </span>
                </div>
                {/* Back */}
                <div
                    className={`${faceBase} bg-[#1E242E]/95`}
                    style={{ transform: 'rotateY(180deg) translateZ(14px)' }}
                >
                    <span className="h-2 w-2 rounded-full bg-[#458DCC]/70" />
                </div>
                {/* Right */}
                <div
                    className={`${faceBase} bg-[#3680C1]/90`}
                    style={{ transform: 'rotateY(90deg) translateZ(14px)' }}
                />
                {/* Left */}
                <div
                    className={`${faceBase} bg-[#272D39]/90`}
                    style={{ transform: 'rotateY(-90deg) translateZ(14px)' }}
                />
                {/* Top */}
                <div
                    className={`${faceBase} bg-[#458DCC]/95`}
                    style={{ transform: 'rotateX(90deg) translateZ(14px)' }}
                />
                {/* Bottom */}
                <div
                    className={`${faceBase} bg-[#181C24]/95`}
                    style={{ transform: 'rotateX(-90deg) translateZ(14px)' }}
                />
            </div>
        </div>
    );
}

function CubeBotAvatar({ size = 40, animated = false }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className={
                animated
                    ? 'transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3'
                    : ''
            }
        >
            {/* Subtle base shadow */}
            <ellipse
                cx="32"
                cy="58"
                rx="16"
                ry="3.5"
                fill="#181C24"
                fillOpacity="0.28"
            />
            {/* Top Face */}
            <polygon
                points="32,7 55,19.5 32,32 9,19.5"
                fill="#458DCC"
                stroke="#7CC0FF"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            {/* Left Face (Visor Face) */}
            <polygon
                points="9,19.5 32,32 32,54 9,41.5"
                fill="#272D39"
                stroke="#485365"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            {/* Right Face */}
            <polygon
                points="55,19.5 32,32 32,54 55,41.5"
                fill="#3680C1"
                stroke="#5BA3E0"
                strokeWidth="1.2"
                strokeLinejoin="round"
            />
            {/* Cute Glowing Visor Screen on Left Face */}
            <polygon
                points="13,25.5 28,33.5 28,44.5 13,36.5"
                fill="#181C24"
                stroke="#458DCC"
                strokeWidth="1"
            />
            {/* Glowing Eyes */}
            <circle cx="17.5" cy="32.5" r="1.7" fill="#7CC0FF" />
            <circle cx="23.5" cy="35.7" r="1.7" fill="#7CC0FF" />
            {/* Tiny antenna node on top */}
            <circle cx="32" cy="18.5" r="2.2" fill="#FFFFFF" fillOpacity="0.9" />
            {/* Side accent vents on right face */}
            <path
                d="M38 35.5L49 29.5M38 40L49 34"
                stroke="#9AA6BC"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeOpacity="0.7"
            />
        </svg>
    );
}

const SYNONYM_MAP = {
    rumah: ['house', 'tropical', 'interior', 'architecture'],
    bangunan: ['house', 'tropical', 'interior'],
    interior: ['interior', 'house', 'tropical'],
    sepatu: ['boots', 'sneakers', 'footwear'],
    boot: ['boots', 'footwear'],
    boots: ['boots', 'footwear'],
    sneaker: ['sneakers', 'footwear'],
    jaket: ['jacket', 'coat', 'hoodie', 'tops'],
    baju: ['tunic', 'jacket', 'hoodie', 'coat', 'tops'],
    kaos: ['tunic', 'tops', 'hoodie'],
    hoodie: ['hoodie', 'jacket', 'tops'],
    mantel: ['coat', 'jacket', 'tops'],
    tunik: ['tunic', 'fantasy', 'tops'],
    pakaian: ['tops', 'bottoms', 'jacket', 'tunic', 'hoodie'],
    celana: ['pants', 'trousers', 'bottoms', 'cargo'],
    rok: ['skirt', 'bottoms'],
    tas: ['bag', 'backpack', 'crossbody', 'accessories'],
    ransel: ['backpack', 'tactical', 'bag'],
    sarung: ['gloves', 'accessories'],
    tangan: ['gloves', 'accessories'],
    sabuk: ['belt', 'utility', 'buckles', 'accessories'],
    syal: ['scarf', 'layered', 'accessories'],
    aksesoris: ['accessories', 'belt', 'bag', 'gloves', 'scarf', 'buckles', 'shoulder'],
    zirah: ['armored', 'fantasy', 'shoulder'],
    fantasi: ['fantasy', 'adventure', 'tunic', 'boots'],
    taktis: ['tactical', 'cargo', 'utility', 'backpack'],
    futuristik: ['futuristic', 'tech', 'cropped'],
};

function expandQueryTokens(rawQuery) {
    const cleaned = rawQuery
        .toLowerCase()
        .replace(/[^a-z0-9.\s]/g, ' ')
        .trim();
    const stopWords = new Set([
        'cari', 'carikan', 'ada', 'model', 'aset', 'asset', '3d', 'yang',
        'dong', 'tolong', 'mau', 'ingin', 'beli', 'unduh', 'download',
        'lihat', 'tampilkan', 'rekomendasi', 'find', 'show', 'me', 'some',
        'the', 'for', 'with', 'dan', 'atau', 'di', 'ke', 'dari', 'apa',
    ]);
    const baseTokens = cleaned
        .split(/\s+/)
        .filter((t) => t.length >= 2 && !stopWords.has(t));
    const expanded = new Set(baseTokens);
    baseTokens.forEach((tok) => {
        if (SYNONYM_MAP[tok]) {
            SYNONYM_MAP[tok].forEach((syn) => expanded.add(syn));
        }
    });
    return Array.from(expanded);
}

function parseBudgetRupiah(text) {
    const match = text.match(
        /(?:di\s*bawah|under|maks(?:imal)?|max|budget|<|<=)\s*(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?/i,
    );
    if (!match) {
        return null;
    }
    const rawNum = Number.parseFloat(match[1].replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(rawNum) || rawNum <= 0) {
        return null;
    }
    const unit = (match[2] || '').toLowerCase();
    if (unit === 'jt' || unit === 'juta') {
        return rawNum * 1000000;
    }
    if (unit === 'rb' || unit === 'ribu' || unit === 'k') {
        return rawNum * 1000;
    }
    return rawNum;
}

function searchCatalogSmart(rawText, catalogModels) {
    const tokens = expandQueryTokens(rawText);
    const directQuery = rawText.trim().toLowerCase();

    return catalogModels
        .map((item) => {
            const formatsText = Array.isArray(item.formats_list)
                ? item.formats_list.join(' ')
                : item.formatExt || '';
            const haystack = `${item.title || ''} ${item.category || ''} ${formatsText} ${item.textures || ''}`.toLowerCase();
            let score = scoreFuzzyMatch(
                directQuery,
                item.title,
                item.category,
                formatsText,
            );
            tokens.forEach((tok) => {
                if (haystack.includes(tok)) {
                    score += tok.length >= 4 ? 18 : 10;
                }
            });
            return { item, score };
        })
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map((entry) => entry.item);
}

function buildBotReply(rawText, catalogModels, lang) {
    const q = rawText.trim().toLowerCase();
    const isId = lang !== 'en';

    // 1. Greetings & Thanks
    if (/^(halo|hai|hello|hi|hey|p|permisi|selamat\s+(pagi|siang|sore|malam))\b/i.test(q)) {
        return {
            text: isId
                ? `Halo! Saya Vexy, asisten pintar ThreeDimensions. Saat ini ada ${catalogModels.length} aset 3D siap pakai. Mau cari model apa (misal "rumah", "jaket", "sepatu boots"), tanya format, atau bantuan pembayaran?`
                : `Hi! I'm Vexy, your smart ThreeDimensions assistant. We have ${catalogModels.length} ready-to-use 3D assets. What are you looking for today?`,
            models: [],
            suggestions: isId
                ? ['Cari aset gratis', 'Kategori apa saja?', 'Cari rumah 3D', 'Cara bayar QRIS']
                : ['Find free assets', 'List categories', 'Find 3D house', 'How to pay?'],
        };
    }

    if (/^(makasih|terima\s*kasih|thanks|thank\s*you|thx|mantap|oke|ok|sip)\b/i.test(q)) {
        return {
            text: isId
                ? 'Sama-sama! Kalau butuh cari aset 3D lain, cek format, atau bantuan transaksi, tinggal chat Vexy lagi ya.'
                : 'You are welcome! Feel free to ask anytime if you need help finding 3D assets or checking formats.',
            models: [],
            suggestions: isId
                ? ['Rekomendasi populer', 'Cari aset gratis', 'Aset saya']
                : ['Popular models', 'Find free assets', 'My assets'],
        };
    }

    // 2. Support / Contact / Admin / WhatsApp
    if (/kontak|hubungi|admin|cs\b|whatsapp|\bwa\b|email|komplain|bantuan|faq/i.test(q)) {
        return {
            text: isId
                ? 'Tim dukungan ThreeDimensions siap membantu:\n• Email: vizziocraft@gmail.com\n• WhatsApp: 083114592416\nAnda juga bisa membaca panduan lengkap di halaman Bantuan & FAQ.'
                : 'Reach ThreeDimensions support anytime:\n• Email: vizziocraft@gmail.com\n• WhatsApp: 083114592416\nOr browse our Help & FAQ center.',
            models: [],
            actions: [
                { label: isId ? 'Buka Bantuan & FAQ' : 'Open Help & FAQ', href: '/bantuan' },
                { label: 'WhatsApp 083114592416', href: 'https://wa.me/6283114592416', external: true },
            ],
        };
    }

    // 3. Account, My Assets, Re-download, Google Login, Password Reset
    if (/aset\s*saya|riwayat|pesanan|order|download\s*ulang|unduh\s*ulang|sudah\s*beli/i.test(q)) {
        return {
            text: isId
                ? 'Semua model 3D yang sudah Anda beli maupun klaim gratis tersimpan permanen di halaman Aset Saya (/pesanan). Anda bisa mengunduh ulang format satuan maupun paket ZIP kapan saja tanpa bayar lagi.'
                : 'All purchased and claimed free 3D models stay permanently in My Assets (/pesanan), ready for unlimited re-downloads.',
            models: [],
            actions: [
                { label: isId ? 'Buka Aset Saya' : 'Open My Assets', href: '/pesanan' },
                { label: isId ? 'Pengaturan Profil' : 'Profile Settings', href: '/profil' },
            ],
        };
    }

    if (/lupa\s*(password|sandi|kata\s*sandi)|reset\s*(password|sandi)/i.test(q)) {
        return {
            text: isId
                ? 'Jika lupa kata sandi, buka halaman Lupa Kata Sandi, masukkan email akun Anda, lalu klik tautan reset yang dikirim otomatis ke inbox Gmail Anda.'
                : 'Use the Forgot Password page with your registered email to receive a secure password reset link.',
            models: [],
            actions: [
                { label: isId ? 'Reset Kata Sandi' : 'Reset Password', href: '/forgot-password' },
            ],
        };
    }

    if (/google|daftar|register|login|masuk|akun/i.test(q)) {
        return {
            text: isId
                ? 'Anda bisa daftar/masuk pakai email biasa atau 1 klik dengan Google. Saat daftar baru dengan Google, cukup lengkapi nomor WhatsApp & tanggal lahir sekali saja, dan Anda bisa ubah profil kapan saja di /profil.'
                : 'You can sign up/in with email or 1-click Google Sign-In, then manage your account anytime at /profil.',
            models: [],
            actions: [
                { label: isId ? 'Masuk' : 'Sign In', href: '/login?fresh=1' },
                { label: isId ? 'Daftar Akun' : 'Register', href: '/register' },
            ],
        };
    }

    // 4. Catalog Stats & Categories List
    if (/kategori|category|categories|ada\s*berapa|total\s*(model|aset)|jumlah\s*(model|aset)/i.test(q)) {
        const cats = Array.from(
            new Set(catalogModels.map((m) => m.category).filter(Boolean)),
        ).sort();
        const freeCount = catalogModels.filter((m) => m.tier === 'free').length;
        const paidCount = catalogModels.length - freeCount;
        return {
            text: isId
                ? `Saat ini tersedia ${catalogModels.length} aset 3D (${freeCount} gratis, ${paidCount} berbayar) dalam ${cats.length} kategori:\n• ${cats.join('\n• ')}\nKetik nama kategori atau jenis model yang Anda cari!`
                : `We currently have ${catalogModels.length} 3D assets (${freeCount} free, ${paidCount} premium) across ${cats.length} categories:\n• ${cats.join('\n• ')}`,
            models: [],
            suggestions: cats.slice(0, 4),
        };
    }

    // 5. Budget / Price Filter
    const maxBudget = parseBudgetRupiah(q);
    if (maxBudget !== null) {
        const affordable = catalogModels
            .filter((m) => Number(m.price_value ?? 0) <= maxBudget)
            .sort((a, b) => Number(b.price_value ?? 0) - Number(a.price_value ?? 0))
            .slice(0, 4);
        return {
            text: isId
                ? affordable.length > 0
                    ? `Ini aset 3D dengan harga ≤ Rp ${Math.round(maxBudget).toLocaleString('id-ID')}:`
                    : `Belum ada aset di bawah Rp ${Math.round(maxBudget).toLocaleString('id-ID')}.`
                : affordable.length > 0
                  ? `Here are 3D assets priced at or under Rp ${Math.round(maxBudget).toLocaleString('id-ID')}:`
                  : `No assets found under Rp ${Math.round(maxBudget).toLocaleString('id-ID')}.`,
            models: affordable,
        };
    }

    // 6. Premium / Paid Assets
    if (/(berbayar|premium|termahal|mahal)/i.test(q) && !/gratis|free/i.test(q)) {
        const paidItems = catalogModels
            .filter((m) => m.tier !== 'free' && Number(m.price_value ?? 0) > 0)
            .slice(0, 4);
        return {
            text: isId
                ? paidItems.length > 0
                    ? 'Berikut aset 3D premium / berbayar di katalog saat ini:'
                    : 'Saat ini seluruh aset di katalog sedang berstatus Gratis! Anda bisa langsung klaim dan unduh.'
                : paidItems.length > 0
                  ? 'Here are our premium 3D assets:'
                  : 'All assets in the catalog are currently Free to claim and download!',
            models: paidItems.length > 0 ? paidItems : catalogModels.slice(0, 3),
        };
    }

    // 7. Free Assets
    if (/gratis|free/i.test(q) && !/bayar|harga|mahal/i.test(q)) {
        const freeItems = catalogModels
            .filter((m) => m.tier === 'free')
            .slice(0, 4);
        return {
            text: isId
                ? `Ada ${catalogModels.filter((m) => m.tier === 'free').length} aset 3D gratis siap diunduh! Ini beberapa rekomendasinya:`
                : `We have ${catalogModels.filter((m) => m.tier === 'free').length} free 3D assets ready to download:`,
            models: freeItems,
            suggestions: isId
                ? ['Bedanya .blend & .glb?', 'Cara unduh tekstur PBR', 'Rekomendasi populer']
                : ['.blend vs .glb?', 'How to get PBR textures?', 'Popular models'],
        };
    }

    // 8. Popular / Top Rated
    if (/populer|trending|terbaik|best|bagus|terlaris|rating/i.test(q)) {
        const popular = [...catalogModels]
            .sort((a, b) => {
                const aScore = (Number(a.downloads_count) || 0) * 2 + (Number(a.ratingAvg) || 0);
                const bScore = (Number(b.downloads_count) || 0) * 2 + (Number(b.ratingAvg) || 0);
                return bScore - aScore;
            })
            .slice(0, 4);
        return {
            text: isId
                ? 'Berikut aset 3D terpopuler & rekomendasi utama di ThreeDimensions:'
                : 'Here are the top recommended 3D assets on ThreeDimensions:',
            models: popular,
        };
    }

    // 9. Software Compatibility (Unity, Unreal, Blender, Maya, 3D Print, Web)
    if (/unity|unreal|ue5|ue4|maya|cinema\s*4d|c4d|3d\s*print|cetak\s*3d|three\.?js|webgl/i.test(q)) {
        return {
            text: isId
                ? 'Rekomendasi format sesuai software Anda:\n• Blender → pakai .blend (native lengkap) atau .glb\n• Unity / Unreal Engine / Maya / C4D → pakai .fbx atau .obj + folder Tekstur PBR\n• Web / Three.js / AR → pakai .glb / .gltf\n• 3D Printing → pakai .stl'
                : 'Recommended formats by software:\n• Blender → .blend or .glb\n• Unity / Unreal / Maya / C4D → .fbx or .obj + PBR textures\n• Web / Three.js / AR → .glb / .gltf\n• 3D Printing → .stl',
            models: [],
            suggestions: isId
                ? ['Cara unduh tekstur PBR', 'Cari aset gratis']
                : ['PBR texture folder', 'Find free assets'],
        };
    }

    // 10. PBR Textures & ZIP Folder Structure
    if (/tekstur|texture|pbr|basecolor|normal\s*map|orm|zip|folder/i.test(q)) {
        return {
            text: isId
                ? 'Folder tekstur PBR (BaseColor, Normal, ORM) disimpan terpisah agar katalog cepat dibuka. Setelah akses unduhan aktif (gratis/lunas), Anda bisa klik "Unduh Folder Tekstur (.zip)" atau "Unduh Semua Folder (.zip)" di halaman unduh aset.'
                : 'PBR texture maps (BaseColor, Normal, ORM) are neatly packaged in separate folders and available via "Download Texture Folder (.zip)" or "Download Full Package (.zip)" once unlocked.',
            models: [],
        };
    }

    // 11. Format Guide (with optional matching models)
    if (/format|blend|glb|gltf|fbx|obj|stl|png/i.test(q)) {
        const formatToken = q.match(/\b(blend|glb|gltf|fbx|obj|stl)\b/i)?.[1]?.toLowerCase();
        const formatMatches = formatToken
            ? catalogModels
                  .filter((m) =>
                      (Array.isArray(m.formats_list) ? m.formats_list : [m.formatExt])
                          .some((f) => String(f || '').toLowerCase().includes(formatToken)),
                  )
                  .slice(0, 3)
            : [];
        return {
            text: isId
                ? 'Ringkasan format di ThreeDimensions:\n• .blend — File sumber asli Blender (editable penuh)\n• .glb / .gltf — Ringan untuk Web, Three.js & AR\n• .fbx / .obj — Cocok untuk Unity, Unreal Engine & Maya\n• .stl — Siap 3D printing\n• Tekstur PBR & Lisensi tersedia dalam arsip .zip.'
                : 'Supported formats on ThreeDimensions:\n• .blend — Native editable Blender source\n• .glb / .gltf — Web, Three.js & AR ready\n• .fbx / .obj — Unity, Unreal Engine & Maya ready\n• .stl — 3D printing ready',
            models: formatMatches,
        };
    }

    // 12. Payment, ZannPay, Pending, Invoice, Gmail Receipt
    if (/bayar|qris|va\b|virtual\s*account|bca|bri|bni|mandiri|gopay|ovo|dana|shopeepay|alfamart|indomaret|zannpay|checkout|pending|belum\s*lunas|invoice|bukti|gmail/i.test(q)) {
        return {
            text: isId
                ? 'Pembayaran diproses otomatis via ZannPay:\n• QRIS (semua e-wallet & m-banking)\n• E-Wallet (GoPay, OVO, DANA, ShopeePay, LinkAja)\n• Virtual Account (BCA, BRI, BNI, Mandiri, BSI, Permata, CIMB, Danamon)\n• Gerai Retail (Alfamart & Indomaret)\n\nSudah bayar tapi status belum berubah? Klik "Refresh Status Pembayaran" di halaman checkout. Bukti bayar juga otomatis terkirim ke Gmail Anda.'
                : 'Payments are processed automatically via ZannPay (QRIS, E-Wallets, 8 Bank Virtual Accounts, and Alfamart/Indomaret). If your status has not updated yet, click "Refresh Payment Status" on checkout. Receipts are emailed automatically.',
            models: [],
            actions: [
                { label: isId ? 'Cek Aset Saya' : 'Check My Assets', href: '/pesanan' },
                { label: isId ? 'Bantuan & FAQ' : 'Help & FAQ', href: '/bantuan' },
            ],
        };
    }

    // 13. License / Commercial Use
    if (/lisensi|license|komersial|commercial|hak\s*cipta|jual\s*ulang|klien|client/i.test(q)) {
        return {
            text: isId
                ? 'Aset ThreeDimensions menggunakan lisensi Royalty-Free Commercial:\n• Boleh dipakai untuk proyek personal, game, arsitektur, iklan, maupun klien.\n• Dilarang menjual ulang atau mendistribusikan file mentahnya sebagai aset terpisah.'
                : 'Assets include a Royalty-Free Commercial license for games, renders, commercials, and client projects. Reselling or redistributing raw 3D files is prohibited.',
            models: [],
            actions: [
                { label: isId ? 'Baca Syarat & Lisensi' : 'Read Terms & License', href: '/syarat-ketentuan' },
            ],
        };
    }

    // 14. Smart Synonym + Fuzzy Catalog Search
    const matches = searchCatalogSmart(rawText, catalogModels);
    if (matches.length > 0) {
        return {
            text: isId
                ? `Saya menemukan ${matches.length} aset 3D yang paling cocok dengan "${rawText.trim()}":`
                : `I found ${matches.length} 3D asset(s) matching "${rawText.trim()}":`,
            models: matches,
            suggestions: isId
                ? ['Cari aset gratis', 'Format yang didukung', 'Cara bayar QRIS']
                : ['Find free assets', 'Supported formats', 'How to pay?'],
        };
    }

    // 15. Smart Fallback with Real Examples from Catalog
    const sampleNames = catalogModels
        .slice(0, 3)
        .map((m) => `"${m.title}"`)
        .join(', ');
    return {
        text: isId
            ? `Maaf, saya belum menemukan aset yang cocok dengan "${rawText.trim()}".\nCoba ketik kata kunci seperti "rumah", "jaket", "sepatu boots", "tas", atau judul seperti ${sampleNames || '"Modern Tropical House"'}. Bisa juga tanya soal format, tekstur PBR, pembayaran ZannPay, atau lisensi.`
            : `I could not find an exact match for "${rawText.trim()}". Try keywords like "house", "jacket", "boots", "backpack", or ask about 3D formats, PBR textures, payments, or licensing.`,
        models: [],
        suggestions: isId
            ? ['Kategori apa saja?', 'Cari aset gratis', 'Hubungi CS / WA']
            : ['List categories', 'Find free assets', 'Contact support'],
    };
}

const CHAT_MESSAGES_KEY = 'td_chatbot_messages';
const CHAT_OPEN_KEY = 'td_chatbot_open';

function buildWelcomeMessage(lang) {
    return {
        id: 'welcome',
        sender: 'bot',
        text:
            lang === 'id'
                ? 'Halo! Saya Vexy, asisten 3D ThreeDimensions. Mau cari model, cek format file, atau tanya soal pembayaran?'
                : 'Hi! I am Vexy, your ThreeDimensions 3D assistant. Looking for a model, format info, or payment help?',
        models: [],
    };
}

export default function ThreeDChatbot({
    models = [],
    lang = 'id',
    liftOnMobile = false,
}) {
    const [isOpen, setIsOpen] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        try {
            return window.sessionStorage.getItem(CHAT_OPEN_KEY) === '1';
        } catch {
            return false;
        }
    });
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState(() => {
        if (typeof window === 'undefined') {
            return [buildWelcomeMessage(lang)];
        }
        try {
            const raw = window.localStorage.getItem(CHAT_MESSAGES_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.slice(-40);
            }
        } catch {
            // Fallback to welcome message
        }
        return [buildWelcomeMessage(lang)];
    });
    const listRef = useRef(null);
    const inputRef = useRef(null);
    const typingTimerRef = useRef(null);

    const closeChat = () => {
        inputRef.current?.blur();
        setIsOpen(false);
    };

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            window.localStorage.setItem(
                CHAT_MESSAGES_KEY,
                JSON.stringify(messages.slice(-40)),
            );
        } catch {
            // Storage unavailable
        }
    }, [messages]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            window.sessionStorage.setItem(CHAT_OPEN_KEY, isOpen ? '1' : '0');
        } catch {
            // Storage unavailable
        }
        window.dispatchEvent(
            new CustomEvent('td-chatbot-toggle', { detail: { open: isOpen } }),
        );
    }, [isOpen]);

    useEffect(() => {
        return () => {
            if (typingTimerRef.current) {
                clearTimeout(typingTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!isOpen || !listRef.current) {
            return;
        }
        listRef.current.scrollTop = listRef.current.scrollHeight;
    }, [messages, isTyping, isOpen]);

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        const onKey = (e) => {
            if (e.key === 'Escape') {
                closeChat();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen]);

    const sendMessage = (text) => {
        const clean = String(text || '').trim();
        if (!clean || isTyping) {
            return;
        }
        const userMsg = {
            id: `u-${Date.now()}`,
            sender: 'user',
            text: clean,
            models: [],
        };
        setMessages((prev) => [...prev, userMsg]);
        setInputValue('');
        setIsTyping(true);

        if (typingTimerRef.current) {
            clearTimeout(typingTimerRef.current);
        }

        typingTimerRef.current = setTimeout(() => {
            const reply = buildBotReply(clean, models, lang);
            const botMsg = {
                id: `b-${Date.now() + 1}`,
                sender: 'bot',
                text: reply.text,
                models: reply.models || [],
                actions: reply.actions || [],
                suggestions: reply.suggestions || [],
            };
            setIsTyping(false);
            setMessages((prev) => [...prev, botMsg]);
            typingTimerRef.current = null;
        }, 420);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        sendMessage(inputValue);
    };

    const lastBotSuggestions = [...messages]
        .reverse()
        .find((m) => m.sender === 'bot' && m.suggestions?.length > 0)
        ?.suggestions;
    const quickPrompts =
        lastBotSuggestions ||
        (lang === 'id' ? QUICK_PROMPTS_ID : QUICK_PROMPTS_EN);
    const launcherPosClass = liftOnMobile
        ? 'bottom-[138px] right-3.5 sm:bottom-6 sm:right-6'
        : 'bottom-5 right-4 sm:bottom-6 sm:right-6';
    const panelPosClass =
        'inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-6 sm:bottom-24';

    return (
        <>
            {/* Mobile Backdrop for easy tap-outside close */}
            <div
                aria-hidden="true"
                onClick={closeChat}
                className={`fixed inset-0 z-40 bg-td-canvas/45 transition-opacity duration-300 sm:hidden ${
                    isOpen
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
            />

            {/* Compact Rotating 3D CubeBot Launcher (does not widen horizontally) */}
            <div
                className={`fixed z-40 transition-all duration-300 ${launcherPosClass} ${
                    isOpen
                        ? 'pointer-events-none scale-90 opacity-0 sm:pointer-events-auto sm:scale-100 sm:opacity-100'
                        : 'scale-100 opacity-100'
                }`}
            >
                <button
                    type="button"
                    onClick={() => (isOpen ? closeChat() : setIsOpen(true))}
                    aria-expanded={isOpen}
                    aria-label={
                        isOpen
                            ? lang === 'id'
                                ? 'Tutup asisten 3D'
                                : 'Close 3D assistant'
                            : lang === 'id'
                              ? 'Buka asisten 3D'
                              : 'Open 3D assistant'
                    }
                    className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border border-[#458DCC]/45 bg-[#181C24]/95 text-white shadow-[0_16px_38px_-10px_rgba(24,28,36,0.58)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-td-blue-bright hover:shadow-[0_20px_44px_-10px_rgba(69,141,204,0.5)] active:scale-95"
                >
                    <SpinningCube3D />
                </button>
            </div>

            {/* 3D Studio HUD Chat Panel */}
            <div
                role="dialog"
                aria-label="Vexy 3D Assistant"
                aria-hidden={!isOpen}
                className={`fixed z-50 flex max-h-[calc(100dvh-5.5rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white text-td-canvas shadow-[0_24px_64px_-14px_rgba(24,28,36,0.38)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:max-h-[540px] sm:w-[372px] dark:border-td-steel/70 dark:bg-td-recessed dark:text-td-ink ${panelPosClass} ${
                    isOpen
                        ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                        : 'pointer-events-none translate-y-5 scale-95 opacity-0'
                }`}
            >
                {/* Isometric Faceted Studio Header */}
                <div className="relative flex items-center justify-between gap-3 overflow-hidden bg-[#181C24] px-4 py-3 text-white">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-8 -right-6 h-24 w-24 rotate-12 rounded-2xl bg-td-blue-bright/20"
                    />
                    <div className="relative flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#272D39] ring-1 ring-white/10">
                            <CubeBotAvatar size={32} />
                        </div>
                        <div>
                            <h3 className="font-display text-sm font-bold">
                                Vexy 3D
                            </h3>
                            <p className="text-[11px] text-[#9AA6BC]">
                                {lang === 'id'
                                    ? 'Asisten aset & format 3D'
                                    : '3D asset & format assistant'}
                            </p>
                        </div>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                        {messages.length > 1 && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (typingTimerRef.current) {
                                        clearTimeout(typingTimerRef.current);
                                        typingTimerRef.current = null;
                                    }
                                    setIsTyping(false);
                                    setMessages([buildWelcomeMessage(lang)]);
                                }}
                                title={
                                    lang === 'id'
                                        ? 'Mulai ulang chat'
                                        : 'Reset chat'
                                }
                                aria-label={
                                    lang === 'id'
                                        ? 'Mulai ulang chat'
                                        : 'Reset chat'
                                }
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                            >
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={closeChat}
                            aria-label={
                                lang === 'id' ? 'Tutup chat' : 'Close chat'
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <svg
                                width="15"
                                height="15"
                                viewBox="0 0 18 18"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Messages Stream (hidden scrollbar UI) */}
                <div
                    ref={listRef}
                    className="td-form-scroll min-h-[180px] flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain bg-[#F8FAFD] p-3.5 sm:max-h-[320px] dark:bg-td-canvas/70"
                >
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${
                                msg.sender === 'user'
                                    ? 'items-end'
                                    : 'items-start'
                            }`}
                        >
                            {msg.sender === 'bot' ? (
                                <div className="flex max-w-[92%] items-start gap-2">
                                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#181C24] ring-1 ring-[#DCE4F0] dark:bg-[#272D39] dark:ring-td-steel/50">
                                        <CubeBotAvatar size={22} />
                                    </span>
                                    <div className="rounded-2xl rounded-tl-sm border border-[#DCE4F0] bg-white px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line text-td-canvas dark:border-td-surface dark:bg-td-recessed dark:text-td-ink">
                                        {msg.text}
                                    </div>
                                </div>
                            ) : (
                                <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-td-blue-bright px-3.5 py-2.5 text-xs leading-relaxed font-medium whitespace-pre-line text-td-canvas">
                                    {msg.text}
                                </div>
                            )}

                            {msg.actions?.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5 pl-9">
                                    {msg.actions.map((act) =>
                                        act.external ? (
                                            <a
                                                key={act.label}
                                                href={act.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex h-8 items-center rounded-lg border border-td-blue/40 bg-[#EEF5FC] px-3 text-[11px] font-bold text-td-blue transition-colors hover:bg-td-blue hover:text-white dark:border-td-blue-bright/40 dark:bg-td-blue/20 dark:text-td-blue-bright"
                                            >
                                                {act.label} &rarr;
                                            </a>
                                        ) : (
                                            <Link
                                                key={act.label}
                                                href={act.href}
                                                onClick={closeChat}
                                                className="inline-flex h-8 items-center rounded-lg border border-td-blue/40 bg-[#EEF5FC] px-3 text-[11px] font-bold text-td-blue transition-colors hover:bg-td-blue hover:text-white dark:border-td-blue-bright/40 dark:bg-td-blue/20 dark:text-td-blue-bright"
                                            >
                                                {act.label} &rarr;
                                            </Link>
                                        ),
                                    )}
                                </div>
                            )}

                            {msg.models?.length > 0 && (
                                <div
                                    className={`mt-2 w-full max-w-[92%] space-y-1.5 ${
                                        msg.sender === 'bot' ? 'pl-9' : ''
                                    }`}
                                >
                                    {msg.models.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/models/${encodeURIComponent(item.id)}`}
                                            className="flex items-center justify-between gap-2.5 rounded-xl border border-[#DCE4F0] bg-white p-2 text-left transition-colors hover:border-td-blue dark:border-td-surface dark:bg-td-recessed dark:hover:border-td-blue-bright"
                                        >
                                            <div className="flex min-w-0 items-center gap-2">
                                                <div className="h-9 w-11 shrink-0 overflow-hidden rounded-lg bg-[#EDF2F8] dark:bg-td-canvas">
                                                    {item.previewImage ? (
                                                        <img
                                                            src={
                                                                item.previewImage
                                                            }
                                                            alt=""
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-td-blue dark:text-td-blue-bright">
                                                            {item.formatExt}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-semibold">
                                                        {item.title}
                                                    </p>
                                                    <p className="truncate text-[10px] text-td-steel dark:text-td-text-soft">
                                                        {item.category} &middot;{' '}
                                                        {item.formatExt}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="shrink-0 rounded-md bg-[#EEF5FC] px-2 py-0.5 text-[10px] font-bold text-td-blue dark:bg-td-blue/20 dark:text-td-blue-bright">
                                                {item.tier === 'free'
                                                    ? 'Gratis'
                                                    : item.price}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {isTyping && (
                        <div className="flex items-start gap-2">
                            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#181C24] ring-1 ring-[#DCE4F0] dark:bg-[#272D39] dark:ring-td-steel/50">
                                <CubeBotAvatar size={22} />
                            </span>
                            <div
                                role="status"
                                aria-label={
                                    lang === 'id'
                                        ? 'Vexy sedang mengetik'
                                        : 'Vexy is typing'
                                }
                                className="inline-flex h-9 items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#DCE4F0] bg-white px-3.5 dark:border-td-surface dark:bg-td-recessed"
                            >
                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-td-blue [animation-delay:0ms] dark:bg-td-blue-bright" />
                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-td-blue [animation-delay:150ms] dark:bg-td-blue-bright" />
                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-td-blue [animation-delay:300ms] dark:bg-td-blue-bright" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Prompt Chips (wrapped cleanly, no scrollbar) */}
                <div className="flex flex-wrap gap-1.5 border-t border-[#EDF2F8] bg-white px-3 py-2 dark:border-td-surface dark:bg-td-recessed">
                    {quickPrompts.map((prompt) => (
                        <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="cursor-pointer rounded-full border border-[#DCE4F0] bg-[#F7FAFE] px-2.5 py-1 text-[11px] font-medium text-td-steel transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-surface dark:bg-td-canvas dark:text-td-text-soft dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                        >
                            {prompt}
                        </button>
                    ))}
                </div>

                {/* Input Bar */}
                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 border-t border-[#EDF2F8] bg-white p-2.5 dark:border-td-surface dark:bg-td-recessed"
                >
                    <input
                        ref={inputRef}
                        type="text"
                        enterKeyHint="send"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={
                            lang === 'id'
                                ? 'Tanya model atau format 3D...'
                                : 'Ask about models or formats...'
                        }
                        className="h-10 min-w-0 flex-1 appearance-none rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] px-3 text-[16px] leading-normal text-td-canvas placeholder:text-[15px] placeholder:text-td-steel focus:border-td-blue focus:outline-none sm:text-sm sm:placeholder:text-sm dark:border-td-steel/60 dark:bg-td-canvas dark:text-td-ink dark:placeholder:text-td-text-soft"
                    />
                    <button
                        type="submit"
                        aria-label={lang === 'id' ? 'Kirim' : 'Send'}
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-td-blue-bright text-td-canvas transition-colors hover:bg-[#5BA3E0] active:scale-95"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path
                                d="M4 12L20 4L13 20L11 13L4 12Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>
                </form>
            </div>
        </>
    );
}
