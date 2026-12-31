export const STUDIO_SOLID_COLORS = [
    { id: 'transparent', label: 'Transparan', swatch: 'transparent' },
    { id: '#FFFFFF', label: 'Pure White', swatch: '#FFFFFF' },
    { id: '#F4F1EC', label: 'Warm Ivory', swatch: '#F4F1EC' },
    { id: '#E4DACB', label: 'Soft Sand', swatch: '#E4DACB' },
    { id: '#DCE3EC', label: 'Cool Mist', swatch: '#DCE3EC' },
    { id: '#B8C2CF', label: 'Silver Gray', swatch: '#B8C2CF' },
    { id: '#7C8797', label: 'Concrete', swatch: '#7C8797' },
    { id: '#475569', label: 'Slate', swatch: '#475569' },
    { id: '#262C37', label: 'Graphite', swatch: '#262C37' },
    { id: '#181C24', label: 'Canvas Dark', swatch: '#181C24' },
    { id: '#0C1018', label: 'Obsidian', swatch: '#0C1018' },
    { id: '#06080C', label: 'Pure Black', swatch: '#06080C' },
    { id: '#132238', label: 'Deep Navy', swatch: '#132238' },
    { id: '#1E2D28', label: 'Deep Sage', swatch: '#1E2D28' },
    { id: '#2B211B', label: 'Espresso', swatch: '#2B211B' },
];

export const STUDIO_OBJECT_COLORS = [
    { id: 'original', label: 'Asli', swatch: 'original' },
    { id: '#F8FAFC', label: 'Putih', swatch: '#F8FAFC' },
    { id: '#ECE3D3', label: 'Krem', swatch: '#ECE3D3' },
    { id: '#C8A986', label: 'Camel', swatch: '#C8A986' },
    { id: '#8D5B4C', label: 'Terracotta', swatch: '#8D5B4C' },
    { id: '#6B2D38', label: 'Burgundy', swatch: '#6B2D38' },
    { id: '#2E435A', label: 'Denim', swatch: '#2E435A' },
    { id: '#1C2A44', label: 'Navy', swatch: '#1C2A44' },
    { id: '#3B4D3E', label: 'Olive', swatch: '#3B4D3E' },
    { id: '#1F3A34', label: 'Emerald', swatch: '#1F3A34' },
    { id: '#6E7785', label: 'Abu Baja', swatch: '#6E7785' },
    { id: '#2A2F38', label: 'Charcoal', swatch: '#2A2F38' },
    { id: '#14161B', label: 'Jet Black', swatch: '#14161B' },
    { id: '#C8A24A', label: 'Gold', swatch: '#C8A24A' },
    { id: '#B7C0CC', label: 'Silver', swatch: '#B7C0CC' },
];

export const STUDIO_OBJECT_FINISHES = [
    { id: 'original', label: 'Asli', roughness: null, metalness: null },
    { id: 'matte', label: 'Matte / Kain', roughness: 0.88, metalness: 0.02 },
    { id: 'satin', label: 'Satin / Kulit', roughness: 0.45, metalness: 0.08 },
    { id: 'glossy', label: 'Glossy', roughness: 0.16, metalness: 0.12 },
    { id: 'metallic', label: 'Metalik', roughness: 0.26, metalness: 0.85 },
];

export const STUDIO_BG_TEMPLATES = [
    // --- Fashion & Apparel Rooms ---
    {
        id: 'room:fashion-boutique',
        category: 'fashion',
        kind: 'room',
        label: 'Butik Pakaian (Atelier)',
        subtitle: 'Dinding plester molding hangat, lantai parket oak bertekstur',
        previewCss:
            'linear-gradient(180deg, #D8CCBC 0%, #C7B6A0 62%, #8F6D4D 63%, #5E432C 100%)',
        wallTop: '#DDD2C4',
        wallMid: '#CABAA6',
        wallBottom: '#B5A18A',
        floorTop: '#967352',
        floorBottom: '#583E28',
        accentLine: '#A08B73',
        spotColor: 'rgba(255, 241, 214, 0.45)',
        floorGlow: 'rgba(255, 232, 194, 0.24)',
        roomStyle: 'boutique',
        ambientIntensity: 0.42,
        directionalIntensity: 1.95,
        keyColor: '#FFF2DC',
        rimColor: '#FFD6A5',
        rimIntensity: 0.95,
        hemiSkyColor: '#FFF6E8',
        hemiGroundColor: '#6E4E33',
        hemiIntensity: 0.45,
        exposure: 0.94,
        envIntensity: 0.42,
    },
    {
        id: 'room:minimal-fitting',
        category: 'fashion',
        kind: 'room',
        label: 'Fitting Room Japandi',
        subtitle: 'Dinding linen bertekstur, kisi kayu & lantai travertine',
        previewCss:
            'linear-gradient(180deg, #DEDAD2 0%, #CFCAC0 62%, #B5ADA0 63%, #8A8174 100%)',
        wallTop: '#E2DED6',
        wallMid: '#D4CFC6',
        wallBottom: '#C1BAB0',
        floorTop: '#B2AAA0',
        floorBottom: '#847C70',
        accentLine: '#ABA296',
        spotColor: 'rgba(255, 252, 244, 0.46)',
        floorGlow: 'rgba(255, 250, 240, 0.24)',
        roomStyle: 'fitting',
        ambientIntensity: 0.46,
        directionalIntensity: 1.85,
        keyColor: '#FFFBF2',
        rimColor: '#D6E4F5',
        rimIntensity: 0.85,
        hemiSkyColor: '#F6F4EE',
        hemiGroundColor: '#8B8275',
        hemiIntensity: 0.48,
        exposure: 0.92,
        envIntensity: 0.4,
    },
    {
        id: 'room:luxury-runway',
        category: 'fashion',
        kind: 'room',
        label: 'Luxury Dark Showroom',
        subtitle: 'Panel arsitektur gelap, marmer batu & spotlight dramatis',
        previewCss:
            'linear-gradient(180deg, #1A202C 0%, #10141D 62%, #191F2B 63%, #07090E 100%)',
        wallTop: '#1B212E',
        wallMid: '#121620',
        wallBottom: '#0B0E15',
        floorTop: '#1A202C',
        floorBottom: '#07090E',
        accentLine: '#2B3548',
        spotColor: 'rgba(176, 210, 255, 0.28)',
        floorGlow: 'rgba(140, 188, 255, 0.18)',
        roomStyle: 'runway',
        ambientIntensity: 0.28,
        directionalIntensity: 2.25,
        keyColor: '#F5F9FF',
        rimColor: '#69A8FF',
        rimIntensity: 1.45,
        hemiSkyColor: '#3B4D6B',
        hemiGroundColor: '#0E121B',
        hemiIntensity: 0.35,
        exposure: 0.95,
        envIntensity: 0.5,
    },

    // --- General & Architectural Rooms ---
    {
        id: 'room:white-gallery',
        category: 'room',
        kind: 'room',
        label: 'Galeri Seni Modern',
        subtitle: 'Dinding beton putih halus, skylight & lantai poles abu',
        previewCss:
            'linear-gradient(180deg, #E3E7EE 0%, #D3D9E2 62%, #B8C0CC 63%, #8D97A6 100%)',
        wallTop: '#E8ECF2',
        wallMid: '#D8DEE7',
        wallBottom: '#C5CDD9',
        floorTop: '#B9C2CF',
        floorBottom: '#8A94A3',
        accentLine: '#AEB8C6',
        spotColor: 'rgba(255, 255, 255, 0.52)',
        floorGlow: 'rgba(255, 255, 255, 0.28)',
        roomStyle: 'gallery',
        ambientIntensity: 0.48,
        directionalIntensity: 1.85,
        keyColor: '#FFFFFF',
        rimColor: '#C8DEFF',
        rimIntensity: 0.85,
        hemiSkyColor: '#F2F6FC',
        hemiGroundColor: '#8A94A3',
        hemiIntensity: 0.48,
        exposure: 0.92,
        envIntensity: 0.42,
    },
    {
        id: 'room:concrete-loft',
        category: 'room',
        kind: 'room',
        label: 'Industrial Concrete Loft',
        subtitle: 'Beton ekspos bertekstur kasar & cahaya jendela samping',
        previewCss:
            'linear-gradient(180deg, #3D444E 0%, #2C323B 62%, #242931 63%, #14171C 100%)',
        wallTop: '#414954',
        wallMid: '#303640',
        wallBottom: '#232830',
        floorTop: '#2A3038',
        floorBottom: '#15181E',
        accentLine: '#4E5764',
        spotColor: 'rgba(220, 232, 248, 0.25)',
        floorGlow: 'rgba(200, 216, 238, 0.16)',
        roomStyle: 'loft',
        ambientIntensity: 0.34,
        directionalIntensity: 2.1,
        keyColor: '#F0F5FF',
        rimColor: '#89B4E8',
        rimIntensity: 1.2,
        hemiSkyColor: '#69788C',
        hemiGroundColor: '#1E2229',
        hemiIntensity: 0.4,
        exposure: 0.94,
        envIntensity: 0.46,
    },
    {
        id: 'room:warm-living',
        category: 'room',
        kind: 'room',
        label: 'Ruang Interior Hangat',
        subtitle: 'Dinding plester hangat, sinar sore & lantai kayu walnut',
        previewCss:
            'linear-gradient(180deg, #D9D0C3 0%, #C6B9A8 62%, #90785E 63%, #5E4B37 100%)',
        wallTop: '#DED6CA',
        wallMid: '#CBC0B0',
        wallBottom: '#B6A895',
        floorTop: '#967E64',
        floorBottom: '#5D4A36',
        accentLine: '#A4937D',
        spotColor: 'rgba(255, 236, 198, 0.44)',
        floorGlow: 'rgba(255, 230, 188, 0.24)',
        roomStyle: 'living',
        ambientIntensity: 0.44,
        directionalIntensity: 1.95,
        keyColor: '#FFEFD2',
        rimColor: '#FFD9A8',
        rimIntensity: 0.9,
        hemiSkyColor: '#FAF2E4',
        hemiGroundColor: '#6B553E',
        hemiIntensity: 0.46,
        exposure: 0.93,
        envIntensity: 0.42,
    },
    {
        id: 'room:cyclorama-pro',
        category: 'room',
        kind: 'room',
        label: 'Studio Foto Cyclorama',
        subtitle: 'Infinity cove halus tanpa sudut dengan softbox overhead',
        previewCss:
            'linear-gradient(180deg, #CDD5E0 0%, #E1E7F0 52%, #C9D2DF 78%, #A5B1C2 100%)',
        wallTop: '#CBD3DF',
        wallMid: '#E0E6EF',
        wallBottom: '#CDD5E1',
        floorTop: '#C1CAD7',
        floorBottom: '#9EAAC0',
        accentLine: '#B8C3D4',
        spotColor: 'rgba(255, 255, 255, 0.56)',
        floorGlow: 'rgba(255, 255, 255, 0.3)',
        roomStyle: 'cyclorama',
        ambientIntensity: 0.46,
        directionalIntensity: 1.85,
        keyColor: '#FFFFFF',
        rimColor: '#CFE2FF',
        rimIntensity: 0.95,
        hemiSkyColor: '#EFF4FA',
        hemiGroundColor: '#98A4B8',
        hemiIntensity: 0.46,
        exposure: 0.92,
        envIntensity: 0.44,
    },

    // --- Clean Studio Gradients ---
    {
        id: 'gradient:studio-daylight',
        category: 'gradient',
        kind: 'gradient',
        label: 'Studio Daylight',
        subtitle: 'Netral seimbang, detail & bayangan tajam',
        inner: '#E5EBF3',
        mid: '#CDD7E5',
        outer: '#A9B6C9',
        ambientIntensity: 0.46,
        directionalIntensity: 1.85,
        keyColor: '#FFFFFF',
        rimColor: '#CBE0FF',
        rimIntensity: 0.9,
        hemiSkyColor: '#EEF4FA',
        hemiGroundColor: '#8B98AB',
        hemiIntensity: 0.45,
        exposure: 0.92,
        envIntensity: 0.42,
    },
    {
        id: 'gradient:obsidian-rim',
        category: 'gradient',
        kind: 'gradient',
        label: 'Obsidian Rim',
        subtitle: 'Spotlight gelap dramatis dengan rim light biru',
        inner: '#242D3E',
        mid: '#141923',
        outer: '#090C12',
        ambientIntensity: 0.28,
        directionalIntensity: 2.2,
        keyColor: '#F6F9FF',
        rimColor: '#5DA3FF',
        rimIntensity: 1.5,
        hemiSkyColor: '#364663',
        hemiGroundColor: '#0B0F17',
        hemiIntensity: 0.32,
        exposure: 0.95,
        envIntensity: 0.5,
    },
    {
        id: 'gradient:warm-clay',
        category: 'gradient',
        kind: 'gradient',
        label: 'Warm Clay',
        subtitle: 'Hangat lembut untuk pakaian & karakter',
        inner: '#E8DDD0',
        mid: '#D4C3AE',
        outer: '#B59E84',
        ambientIntensity: 0.44,
        directionalIntensity: 1.9,
        keyColor: '#FFF3DF',
        rimColor: '#FFD8AA',
        rimIntensity: 0.95,
        hemiSkyColor: '#F8EFE3',
        hemiGroundColor: '#877059',
        hemiIntensity: 0.45,
        exposure: 0.93,
        envIntensity: 0.42,
    },
    {
        id: 'gradient:arctic-frost',
        category: 'gradient',
        kind: 'gradient',
        label: 'Arctic Frost',
        subtitle: 'Biru es modern & sejuk',
        inner: '#DDEBF8',
        mid: '#BBD6F0',
        outer: '#8CB4DC',
        ambientIntensity: 0.44,
        directionalIntensity: 1.85,
        keyColor: '#F7FBFF',
        rimColor: '#99C8FF',
        rimIntensity: 1.0,
        hemiSkyColor: '#E6F2FF',
        hemiGroundColor: '#6D8AA8',
        hemiIntensity: 0.45,
        exposure: 0.92,
        envIntensity: 0.44,
    },
    {
        id: 'gradient:champagne-silk',
        category: 'gradient',
        kind: 'gradient',
        label: 'Champagne Silk',
        subtitle: 'Emas-krem elegan untuk aset premium',
        inner: '#ECE1CE',
        mid: '#D4C0A1',
        outer: '#AD9470',
        ambientIntensity: 0.42,
        directionalIntensity: 1.95,
        keyColor: '#FFF4DE',
        rimColor: '#FFE0B0',
        rimIntensity: 1.05,
        hemiSkyColor: '#FBF3E4',
        hemiGroundColor: '#7C6549',
        hemiIntensity: 0.44,
        exposure: 0.93,
        envIntensity: 0.46,
    },
    {
        id: 'gradient:slate-monochrome',
        category: 'gradient',
        kind: 'gradient',
        label: 'Slate Monochrome',
        subtitle: 'Abu gelap editorial netral',
        inner: '#333A47',
        mid: '#20252F',
        outer: '#101319',
        ambientIntensity: 0.32,
        directionalIntensity: 2.1,
        keyColor: '#FFFFFF',
        rimColor: '#9BB4D4',
        rimIntensity: 1.25,
        hemiSkyColor: '#566275',
        hemiGroundColor: '#161A22',
        hemiIntensity: 0.38,
        exposure: 0.94,
        envIntensity: 0.48,
    },
    {
        id: 'gradient:cyber-dusk',
        category: 'gradient',
        kind: 'gradient',
        label: 'Cyber Dusk',
        subtitle: 'Indigo malam kontras tinggi',
        inner: '#222D48',
        mid: '#141B30',
        outer: '#0A0D1C',
        ambientIntensity: 0.3,
        directionalIntensity: 2.15,
        keyColor: '#F0F4FF',
        rimColor: '#789BFF',
        rimIntensity: 1.4,
        hemiSkyColor: '#3B4D7A',
        hemiGroundColor: '#0E1224',
        hemiIntensity: 0.34,
        exposure: 0.95,
        envIntensity: 0.48,
    },
];

export function isRoomBackdrop(bgValue) {
    return typeof bgValue === 'string' && bgValue.startsWith('room:');
}

export function getStudioLightingProfile(bgValue) {
    const tpl = STUDIO_BG_TEMPLATES.find((item) => item.id === bgValue);
    if (tpl) {
        return {
            keyColor: tpl.keyColor || '#FFFFFF',
            rimColor: tpl.rimColor || '#9CC4F5',
            rimIntensity: tpl.rimIntensity ?? 0.95,
            hemiSkyColor: tpl.hemiSkyColor || '#EEF4FA',
            hemiGroundColor: tpl.hemiGroundColor || '#4A5568',
            hemiIntensity: tpl.hemiIntensity ?? 0.42,
            exposure: tpl.exposure ?? 0.93,
            envIntensity: tpl.envIntensity ?? 0.42,
        };
    }

    // Detect dark vs light solid color to adapt lighting automatically
    let isDarkSolid = true;
    if (typeof bgValue === 'string' && /^#[0-9A-Fa-f]{6}$/.test(bgValue)) {
        const r = parseInt(bgValue.slice(1, 3), 16);
        const g = parseInt(bgValue.slice(3, 5), 16);
        const b = parseInt(bgValue.slice(5, 7), 16);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        isDarkSolid = luminance < 0.45;
    }

    return {
        keyColor: '#FFFFFF',
        rimColor: isDarkSolid ? '#7AB2FF' : '#CFE2FF',
        rimIntensity: isDarkSolid ? 1.2 : 0.85,
        hemiSkyColor: isDarkSolid ? '#4A5B75' : '#F4F7FB',
        hemiGroundColor: isDarkSolid ? '#141820' : '#8A96A8',
        hemiIntensity: isDarkSolid ? 0.36 : 0.44,
        exposure: 0.93,
        envIntensity: 0.42,
    };
}

export function applyObjectAppearance(
    THREE,
    root,
    objectColor = 'original',
    objectFinish = 'original',
) {
    if (!root) {
        return;
    }

    const useCustomColor =
        typeof objectColor === 'string' &&
        objectColor !== 'original' &&
        /^#[0-9A-Fa-f]{6}$/.test(objectColor);
    const finishPreset =
        STUDIO_OBJECT_FINISHES.find((f) => f.id === objectFinish) ??
        STUDIO_OBJECT_FINISHES[0];

    root.traverse((child) => {
        if (!child.isMesh || !child.material) {
            return;
        }
        const mats = Array.isArray(child.material)
            ? child.material
            : [child.material];

        mats.forEach((mat) => {
            if (!mat || !mat.isMaterial) {
                return;
            }
            if (mat.color && !mat.userData.__origColor) {
                mat.userData.__origColor = mat.color.clone();
            }
            if (
                typeof mat.roughness === 'number' &&
                mat.userData.__origRoughness === undefined
            ) {
                mat.userData.__origRoughness = mat.roughness;
            }
            if (
                typeof mat.metalness === 'number' &&
                mat.userData.__origMetalness === undefined
            ) {
                mat.userData.__origMetalness = mat.metalness;
            }

            if (mat.color) {
                if (useCustomColor) {
                    mat.color.set(objectColor);
                } else if (mat.userData.__origColor) {
                    mat.color.copy(mat.userData.__origColor);
                }
            }

            if (typeof mat.roughness === 'number') {
                mat.roughness =
                    finishPreset.roughness !== null
                        ? finishPreset.roughness
                        : (mat.userData.__origRoughness ?? mat.roughness);
            }
            if (typeof mat.metalness === 'number') {
                mat.metalness =
                    finishPreset.metalness !== null
                        ? finishPreset.metalness
                        : (mat.userData.__origMetalness ?? mat.metalness);
            }

            mat.needsUpdate = true;
        });
    });
}

// Deterministic pseudo-random for rich, consistent procedural wall/floor textures
function createSeededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

function drawSurfaceGrain(ctx, x, y, w, h, opacity = 0.05, seed = 42) {
    const tile = document.createElement('canvas');
    tile.width = 160;
    tile.height = 160;
    const tCtx = tile.getContext('2d');
    if (!tCtx) return;

    const imgData = tCtx.createImageData(tile.width, tile.height);
    const data = imgData.data;
    const rand = createSeededRandom(seed);

    for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(rand() * 255);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = Math.floor(opacity * 255);
    }
    tCtx.putImageData(imgData, 0, 0);

    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern) {
        ctx.save();
        ctx.fillStyle = pattern;
        ctx.fillRect(x, y, w, h);
        ctx.restore();
    }
}

function drawPlasterCloudTexture(ctx, width, horizonY, isDark, seed = 7) {
    const rand = createSeededRandom(seed);
    ctx.save();
    for (let i = 0; i < 42; i++) {
        const cx = rand() * width;
        const cy = rand() * horizonY;
        const radius = 90 + rand() * 240;
        const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, radius);
        const lightBlob = rand() > 0.5;
        const color = isDark
            ? lightBlob
                ? 'rgba(255,255,255,0.03)'
                : 'rgba(0,0,0,0.09)'
            : lightBlob
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(70,56,42,0.045)';
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
    ctx.restore();
}

function drawWoodFloorGrain(ctx, width, height, horizonY, seed = 99) {
    const rand = createSeededRandom(seed);
    const floorH = height - horizonY;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, width, floorH);
    ctx.clip();

    // Subtle organic wood fibers running along perspective
    const vanishX = width * 0.5;
    const vanishY = horizonY - height * 0.16;
    for (let i = 0; i < 160; i++) {
        const bx = (rand() - 0.5) * width * 2.4 + vanishX;
        const t = (horizonY - vanishY) / (height - vanishY);
        const sx = vanishX + (bx - vanishX) * t;
        ctx.strokeStyle =
            rand() > 0.45
                ? `rgba(42, 26, 14, ${0.05 + rand() * 0.08})`
                : `rgba(255, 232, 200, ${0.03 + rand() * 0.05})`;
        ctx.lineWidth = 1 + rand() * 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, horizonY);
        ctx.lineTo(bx, height);
        ctx.stroke();
    }
    ctx.restore();
}

function drawStoneFloorTexture(ctx, width, height, horizonY, isDark, seed = 133) {
    const rand = createSeededRandom(seed);
    const floorH = height - horizonY;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, width, floorH);
    ctx.clip();

    for (let i = 0; i < 55; i++) {
        const cx = rand() * width;
        const cy = horizonY + rand() * floorH;
        const rx = 50 + rand() * 180;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
        g.addColorStop(
            0,
            isDark
                ? rand() > 0.5
                    ? 'rgba(255,255,255,0.035)'
                    : 'rgba(0,0,0,0.14)'
                : rand() > 0.5
                  ? 'rgba(255,255,255,0.09)'
                  : 'rgba(50,58,70,0.055)',
        );
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - rx, cy - rx * 0.5, rx * 2, rx);
    }
    ctx.restore();
}

function drawRoomBackdrop(ctx, width, height, template) {
    const horizonY = Math.round(height * 0.64);
    const isCyclorama = template.roomStyle === 'cyclorama';
    const isDark =
        template.roomStyle === 'runway' || template.roomStyle === 'loft';

    // 1. Back Wall Base Gradient
    const wallGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    wallGrad.addColorStop(0, template.wallTop);
    wallGrad.addColorStop(0.65, template.wallMid);
    wallGrad.addColorStop(1, template.wallBottom);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, horizonY + (isCyclorama ? 90 : 0));

    // 2. Organic Wall Plaster / Linen / Concrete Texture
    drawPlasterCloudTexture(
        ctx,
        width,
        horizonY,
        isDark,
        template.id.length * 17,
    );
    drawSurfaceGrain(ctx, 0, 0, width, horizonY, isDark ? 0.045 : 0.038, 19);

    // 3. Soft Architectural Overhead Spotlight on Wall
    const spotGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.24,
        width * 0.03,
        width * 0.5,
        height * 0.36,
        width * 0.54,
    );
    spotGrad.addColorStop(0, template.spotColor);
    spotGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // 4. Architectural Wall Details per Room Style
    if (!isCyclorama) {
        ctx.save();
        if (template.roomStyle === 'boutique') {
            // Luxury Parisian Boutique Molding Panels with depth highlight/shadow
            const panelTop = Math.round(height * 0.085);
            const panelBottom = Math.round(horizonY - height * 0.075);
            const panels = [
                [0.055, 0.265],
                [0.305, 0.695],
                [0.735, 0.945],
            ];
            panels.forEach(([xStart, xEnd]) => {
                const px = Math.round(width * xStart);
                const pw = Math.round(width * (xEnd - xStart));
                const ph = panelBottom - panelTop;
                ctx.strokeStyle = 'rgba(92, 72, 52, 0.28)';
                ctx.lineWidth = 4;
                ctx.strokeRect(px, panelTop, pw, ph);
                ctx.strokeStyle = 'rgba(255, 248, 236, 0.42)';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 6, panelTop + 6, pw - 12, ph - 12);
                ctx.strokeStyle = 'rgba(110, 88, 66, 0.18)';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 18, panelTop + 18, pw - 36, ph - 36);
            });

            // Subtle brass clothing rail silhouette on far left edge
            ctx.strokeStyle = 'rgba(145, 114, 72, 0.34)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(width * 0.085, horizonY);
            ctx.lineTo(width * 0.085, height * 0.22);
            ctx.lineTo(width * 0.225, height * 0.22);
            ctx.lineTo(width * 0.225, horizonY);
            ctx.stroke();
        } else if (template.roomStyle === 'fitting') {
            // Vertical Japandi oak wood slats on side edges with shadow depth
            for (let i = 0; i < 6; i++) {
                const lx = width * (0.035 + i * 0.024);
                const rx = width * (0.835 + i * 0.024);
                ctx.fillStyle = 'rgba(130, 112, 92, 0.22)';
                ctx.fillRect(lx, 0, 11, horizonY);
                ctx.fillRect(rx, 0, 11, horizonY);
                ctx.fillStyle = 'rgba(255, 252, 246, 0.24)';
                ctx.fillRect(lx + 11, 0, 2, horizonY);
                ctx.fillRect(rx + 11, 0, 2, horizonY);
            }
            // Angled sunlit window wash
            const sunGrad = ctx.createLinearGradient(
                0,
                0,
                width * 0.65,
                horizonY,
            );
            sunGrad.addColorStop(0, 'rgba(255, 250, 238, 0.34)');
            sunGrad.addColorStop(1, 'rgba(255, 250, 238, 0)');
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(width * 0.4, 0);
            ctx.lineTo(width * 0.66, horizonY);
            ctx.lineTo(width * 0.14, horizonY);
            ctx.closePath();
            ctx.fill();
        } else if (template.roomStyle === 'runway') {
            // Fluted architectural dark panels + dramatic spotlight beam
            for (let x = 0; x < width; x += 42) {
                ctx.fillStyle =
                    x % 84 === 0
                        ? 'rgba(255, 255, 255, 0.032)'
                        : 'rgba(0, 0, 0, 0.18)';
                ctx.fillRect(x, 0, 18, horizonY);
            }
            const coneGrad = ctx.createLinearGradient(
                width * 0.5,
                0,
                width * 0.5,
                horizonY,
            );
            coneGrad.addColorStop(0, 'rgba(176, 212, 255, 0.28)');
            coneGrad.addColorStop(1, 'rgba(176, 212, 255, 0)');
            ctx.fillStyle = coneGrad;
            ctx.beginPath();
            ctx.moveTo(width * 0.36, 0);
            ctx.lineTo(width * 0.64, 0);
            ctx.lineTo(width * 0.84, horizonY);
            ctx.lineTo(width * 0.16, horizonY);
            ctx.closePath();
            ctx.fill();
        } else if (template.roomStyle === 'gallery') {
            ctx.strokeStyle = 'rgba(120, 134, 154, 0.24)';
            ctx.lineWidth = 2;
            [0.23, 0.77].forEach((ratio) => {
                ctx.beginPath();
                ctx.moveTo(width * ratio, 0);
                ctx.lineTo(width * ratio, horizonY);
                ctx.stroke();
            });
            const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.13);
            skyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
            skyGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(width * 0.24, 0, width * 0.52, height * 0.13);
        } else if (template.roomStyle === 'loft') {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.lineWidth = 2;
            [0.2, 0.4, 0.6, 0.8].forEach((r) => {
                ctx.beginPath();
                ctx.moveTo(width * r, 0);
                ctx.lineTo(width * r, horizonY);
                ctx.stroke();
            });
            ctx.beginPath();
            ctx.moveTo(0, horizonY * 0.5);
            ctx.lineTo(width, horizonY * 0.5);
            ctx.stroke();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            [0.1, 0.3, 0.5, 0.7, 0.9].forEach((rx) => {
                [0.25, 0.75].forEach((ry) => {
                    ctx.beginPath();
                    ctx.arc(width * rx, horizonY * ry, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                });
            });
        } else if (template.roomStyle === 'living') {
            const railY = Math.round(horizonY * 0.68);
            ctx.fillStyle = 'rgba(110, 88, 66, 0.12)';
            ctx.fillRect(0, railY, width, horizonY - railY);
            ctx.fillStyle = 'rgba(255, 248, 236, 0.48)';
            ctx.fillRect(0, railY, width, 3);
            const sunGrad = ctx.createLinearGradient(
                width,
                0,
                width * 0.3,
                horizonY,
            );
            sunGrad.addColorStop(0, 'rgba(255, 234, 190, 0.34)');
            sunGrad.addColorStop(1, 'rgba(255, 234, 190, 0)');
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.moveTo(width, 0);
            ctx.lineTo(width * 0.6, 0);
            ctx.lineTo(width * 0.32, horizonY);
            ctx.lineTo(width * 0.88, horizonY);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // 5. Floor with Perspective Gradient + Realistic Material Texture
    if (isCyclorama) {
        const coveGrad = ctx.createLinearGradient(0, horizonY - 95, 0, height);
        coveGrad.addColorStop(0, 'rgba(224, 230, 239, 0)');
        coveGrad.addColorStop(0.28, template.wallBottom);
        coveGrad.addColorStop(0.56, template.floorTop);
        coveGrad.addColorStop(1, template.floorBottom);
        ctx.fillStyle = coveGrad;
        ctx.fillRect(0, horizonY - 95, width, height - (horizonY - 95));
        drawSurfaceGrain(ctx, 0, horizonY - 40, width, height - horizonY + 40, 0.03, 55);
    } else {
        const floorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        floorGrad.addColorStop(0, template.floorTop);
        floorGrad.addColorStop(1, template.floorBottom);
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        if (
            template.roomStyle === 'boutique' ||
            template.roomStyle === 'living'
        ) {
            drawWoodFloorGrain(ctx, width, height, horizonY, 88);
        } else {
            drawStoneFloorTexture(ctx, width, height, horizonY, isDark, 144);
        }
        drawSurfaceGrain(ctx, 0, horizonY, width, height - horizonY, isDark ? 0.05 : 0.04, 71);

        // Baseboard skirting + wall-floor ambient occlusion shadow
        const skirtH = Math.round(height * 0.024);
        ctx.fillStyle = template.accentLine;
        ctx.fillRect(0, horizonY - skirtH, width, skirtH);

        const seamShadow = ctx.createLinearGradient(
            0,
            horizonY,
            0,
            horizonY + 34,
        );
        seamShadow.addColorStop(0, 'rgba(0, 0, 0, 0.3)');
        seamShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = seamShadow;
        ctx.fillRect(0, horizonY, width, 34);

        // Perspective floor planks / stone tiles
        ctx.save();
        ctx.strokeStyle = isDark
            ? 'rgba(255, 255, 255, 0.06)'
            : 'rgba(54, 42, 30, 0.14)';
        ctx.lineWidth = 1.6;
        const vanishX = width * 0.5;
        const vanishY = horizonY - height * 0.14;
        const lines = 12;
        for (let i = -lines; i <= lines; i++) {
            const bottomX = vanishX + i * (width * 0.12);
            const t = (horizonY - vanishY) / (height - vanishY);
            const startX = vanishX + (bottomX - vanishX) * t;
            ctx.beginPath();
            ctx.moveTo(startX, horizonY);
            ctx.lineTo(bottomX, height);
            ctx.stroke();
        }
        [0.14, 0.34, 0.6, 0.9].forEach((step) => {
            const y = horizonY + (height - horizonY) * step;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        });
        ctx.restore();
    }

    // 6. Center Floor Light Pool + Grounding Shadow
    const floorGlow = ctx.createRadialGradient(
        width * 0.5,
        horizonY + (height - horizonY) * 0.4,
        width * 0.03,
        width * 0.5,
        horizonY + (height - horizonY) * 0.44,
        width * 0.4,
    );
    floorGlow.addColorStop(0, template.floorGlow);
    floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, horizonY - 40, width, height - horizonY + 40);

    const aoGrad = ctx.createRadialGradient(
        width * 0.5,
        horizonY + (height - horizonY) * 0.34,
        width * 0.015,
        width * 0.5,
        horizonY + (height - horizonY) * 0.34,
        width * 0.21,
    );
    aoGrad.addColorStop(0, 'rgba(0, 0, 0, 0.2)');
    aoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // 7. Cinematic Studio Vignette
    const vigGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        width * 0.28,
        width * 0.5,
        height * 0.5,
        width * 0.78,
    );
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(
        1,
        isDark ? 'rgba(0, 0, 0, 0.52)' : 'rgba(15, 23, 42, 0.24)',
    );
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, width, height);
}

export function applyStudioSceneBackground(THREE, scene, bgValue) {
    if (!scene) {
        return;
    }

    if (scene.background && scene.background.isTexture) {
        scene.background.dispose();
    }

    if (!bgValue || bgValue === 'transparent') {
        scene.background = null;
        return;
    }

    const template = STUDIO_BG_TEMPLATES.find((item) => item.id === bgValue);
    if (!template) {
        try {
            scene.background = new THREE.Color(bgValue);
        } catch {
            scene.background = null;
        }
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        scene.background = new THREE.Color(
            template.mid || template.wallMid || '#181C24',
        );
        return;
    }

    if (template.kind === 'room') {
        drawRoomBackdrop(ctx, canvas.width, canvas.height, template);
    } else {
        const gradient = ctx.createRadialGradient(
            canvas.width * 0.5,
            canvas.height * 0.42,
            canvas.width * 0.06,
            canvas.width * 0.5,
            canvas.height * 0.5,
            canvas.width * 0.72,
        );
        gradient.addColorStop(0, template.inner);
        gradient.addColorStop(0.55, template.mid);
        gradient.addColorStop(1, template.outer);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawSurfaceGrain(ctx, 0, 0, canvas.width, canvas.height, 0.032, 31);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    scene.background = texture;
}
