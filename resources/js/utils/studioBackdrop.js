export const STUDIO_SOLID_COLORS = [
    { id: 'transparent', label: 'Transparan', swatch: 'transparent' },
    { id: '#FFFFFF', label: 'Pure White', swatch: '#FFFFFF' },
    { id: '#F8FAFC', label: 'Snow', swatch: '#F8FAFC' },
    { id: '#F7F3EC', label: 'Warm Ivory', swatch: '#F7F3EC' },
    { id: '#EAE0D2', label: 'Soft Sand', swatch: '#EAE0D2' },
    { id: '#E2E8F0', label: 'Cool Mist', swatch: '#E2E8F0' },
    { id: '#CBD5E1', label: 'Silver Gray', swatch: '#CBD5E1' },
    { id: '#94A3B8', label: 'Concrete', swatch: '#94A3B8' },
    { id: '#475569', label: 'Slate', swatch: '#475569' },
    { id: '#272D39', label: 'Graphite', swatch: '#272D39' },
    { id: '#181C24', label: 'Canvas Dark', swatch: '#181C24' },
    { id: '#0B0F17', label: 'Obsidian', swatch: '#0B0F17' },
    { id: '#05070B', label: 'Pure Black', swatch: '#05070B' },
    { id: '#132238', label: 'Deep Navy', swatch: '#132238' },
    { id: '#1E2D28', label: 'Deep Sage', swatch: '#1E2D28' },
    { id: '#2B211B', label: 'Espresso', swatch: '#2B211B' },
];

export const STUDIO_BG_TEMPLATES = [
    // --- Fashion & Apparel Rooms ---
    {
        id: 'room:fashion-boutique',
        category: 'fashion',
        kind: 'room',
        label: 'Butik Pakaian (Atelier)',
        subtitle: 'Ruang butik hangat, panel molding & lantai oak',
        previewCss:
            'linear-gradient(180deg, #EFE7DC 0%, #E3D6C5 62%, #B89978 63%, #8C6D4F 100%)',
        wallTop: '#F3ECE2',
        wallMid: '#E6DACB',
        wallBottom: '#D6C6B2',
        floorTop: '#C4A582',
        floorBottom: '#8C6B4B',
        accentLine: '#BFA992',
        spotColor: 'rgba(255, 250, 240, 0.55)',
        floorGlow: 'rgba(255, 246, 230, 0.32)',
        roomStyle: 'boutique',
        ambientIntensity: 1.25,
        directionalIntensity: 2.15,
    },
    {
        id: 'room:minimal-fitting',
        category: 'fashion',
        kind: 'room',
        label: 'Fitting Room Minimalis',
        subtitle: 'Ruang pakaian bersih gaya Japandi & cahaya jendela',
        previewCss:
            'linear-gradient(180deg, #F6F5F2 0%, #E9E6E0 62%, #D4CEC4 63%, #B8B0A4 100%)',
        wallTop: '#F8F7F4',
        wallMid: '#ECE9E3',
        wallBottom: '#DFDBD3',
        floorTop: '#D4CEC4',
        floorBottom: '#ADA598',
        accentLine: '#C8C1B5',
        spotColor: 'rgba(255, 255, 255, 0.6)',
        floorGlow: 'rgba(255, 255, 255, 0.34)',
        roomStyle: 'fitting',
        ambientIntensity: 1.32,
        directionalIntensity: 2.0,
    },
    {
        id: 'room:luxury-runway',
        category: 'fashion',
        kind: 'room',
        label: 'Luxury Dark Showroom',
        subtitle: 'Ruang pamer fashion gelap mewah dengan spotlight',
        previewCss:
            'linear-gradient(180deg, #1E2430 0%, #141922 62%, #1D232E 63%, #0A0D13 100%)',
        wallTop: '#1F2633',
        wallMid: '#151A24',
        wallBottom: '#0F131B',
        floorTop: '#1C222E',
        floorBottom: '#090C12',
        accentLine: '#2B3548',
        spotColor: 'rgba(186, 214, 255, 0.24)',
        floorGlow: 'rgba(148, 190, 255, 0.16)',
        roomStyle: 'runway',
        ambientIntensity: 0.92,
        directionalIntensity: 2.55,
    },

    // --- General & Architectural Rooms ---
    {
        id: 'room:white-gallery',
        category: 'room',
        kind: 'room',
        label: 'Galeri Seni Putih',
        subtitle: 'Ruang pameran museum terang & lantai beton poles',
        previewCss:
            'linear-gradient(180deg, #FAFBFC 0%, #ECEFF4 62%, #DCE1E8 63%, #BFC7D3 100%)',
        wallTop: '#FFFFFF',
        wallMid: '#F1F4F8',
        wallBottom: '#E3E8EF',
        floorTop: '#D9DFE8',
        floorBottom: '#B4BECC',
        accentLine: '#CBD3DF',
        spotColor: 'rgba(255, 255, 255, 0.7)',
        floorGlow: 'rgba(255, 255, 255, 0.4)',
        roomStyle: 'gallery',
        ambientIntensity: 1.35,
        directionalIntensity: 2.05,
    },
    {
        id: 'room:concrete-loft',
        category: 'room',
        kind: 'room',
        label: 'Industrial Concrete Loft',
        subtitle: 'Ruangan loft beton arsitektural & cahaya samping',
        previewCss:
            'linear-gradient(180deg, #4B535E 0%, #373E47 62%, #2B3139 63%, #1A1E24 100%)',
        wallTop: '#4E5661',
        wallMid: '#3C434D',
        wallBottom: '#2E343D',
        floorTop: '#333942',
        floorBottom: '#1B1F26',
        accentLine: '#5A6370',
        spotColor: 'rgba(226, 236, 248, 0.24)',
        floorGlow: 'rgba(210, 224, 240, 0.16)',
        roomStyle: 'loft',
        ambientIntensity: 1.05,
        directionalIntensity: 2.35,
    },
    {
        id: 'room:warm-living',
        category: 'room',
        kind: 'room',
        label: 'Ruang Interior Hangat',
        subtitle: 'Interior modern beige-walnut dengan sinar matahari lembut',
        previewCss:
            'linear-gradient(180deg, #EFEAE2 0%, #DFD6C9 62%, #B9A58D 63%, #8A745B 100%)',
        wallTop: '#F4EFE7',
        wallMid: '#E4DBCE',
        wallBottom: '#D3C7B6',
        floorTop: '#BFA98E',
        floorBottom: '#8A735A',
        accentLine: '#C4B39D',
        spotColor: 'rgba(255, 244, 220, 0.5)',
        floorGlow: 'rgba(255, 242, 214, 0.28)',
        roomStyle: 'living',
        ambientIntensity: 1.25,
        directionalIntensity: 2.2,
    },
    {
        id: 'room:cyclorama-pro',
        category: 'room',
        kind: 'room',
        label: 'Studio Foto Cyclorama',
        subtitle: 'Infinity cove melengkung tanpa sudut untuk katalog pro',
        previewCss:
            'linear-gradient(180deg, #E7ECF2 0%, #F6F8FB 52%, #E4E9F0 78%, #C9D2DF 100%)',
        wallTop: '#E4EAF2',
        wallMid: '#F5F7FA',
        wallBottom: '#E7ECF3',
        floorTop: '#DCE3EC',
        floorBottom: '#C0CAD8',
        accentLine: '#D1DAE6',
        spotColor: 'rgba(255, 255, 255, 0.72)',
        floorGlow: 'rgba(255, 255, 255, 0.45)',
        roomStyle: 'cyclorama',
        ambientIntensity: 1.35,
        directionalIntensity: 2.0,
    },

    // --- Clean Studio Gradients ---
    {
        id: 'gradient:studio-daylight',
        category: 'gradient',
        kind: 'gradient',
        label: 'Studio Daylight',
        subtitle: 'Cerah netral, detail tajam',
        inner: '#F8FAFC',
        mid: '#E6EFF8',
        outer: '#CBD5E1',
        ambientIntensity: 1.25,
        directionalIntensity: 2.1,
    },
    {
        id: 'gradient:obsidian-rim',
        category: 'gradient',
        kind: 'gradient',
        label: 'Obsidian Rim',
        subtitle: 'Spotlight gelap dramatis',
        inner: '#2A3447',
        mid: '#181E29',
        outer: '#0B0F17',
        ambientIntensity: 0.95,
        directionalIntensity: 2.55,
    },
    {
        id: 'gradient:warm-clay',
        category: 'gradient',
        kind: 'gradient',
        label: 'Warm Clay',
        subtitle: 'Hangat lembut untuk karakter & fashion',
        inner: '#FFFBF5',
        mid: '#F5EBDD',
        outer: '#E2D0BC',
        ambientIntensity: 1.2,
        directionalIntensity: 2.2,
    },
    {
        id: 'gradient:arctic-frost',
        category: 'gradient',
        kind: 'gradient',
        label: 'Arctic Frost',
        subtitle: 'Biru es modern & bersih',
        inner: '#F0F7FF',
        mid: '#D7E9FD',
        outer: '#A8CFF8',
        ambientIntensity: 1.3,
        directionalIntensity: 2.0,
    },
    {
        id: 'gradient:champagne-silk',
        category: 'gradient',
        kind: 'gradient',
        label: 'Champagne Silk',
        subtitle: 'Nuansa emas-krem elegan untuk aset premium',
        inner: '#FFFDF8',
        mid: '#F3E7D3',
        outer: '#D9C3A3',
        ambientIntensity: 1.22,
        directionalIntensity: 2.15,
    },
    {
        id: 'gradient:slate-monochrome',
        category: 'gradient',
        kind: 'gradient',
        label: 'Slate Monochrome',
        subtitle: 'Abu gelap editorial netral',
        inner: '#3A4250',
        mid: '#252B36',
        outer: '#141820',
        ambientIntensity: 1.0,
        directionalIntensity: 2.4,
    },
    {
        id: 'gradient:cyber-dusk',
        category: 'gradient',
        kind: 'gradient',
        label: 'Cyber Dusk',
        subtitle: 'Indigo malam kontras tinggi',
        inner: '#25314D',
        mid: '#161D35',
        outer: '#0D1024',
        ambientIntensity: 1.0,
        directionalIntensity: 2.4,
    },
];

export function isRoomBackdrop(bgValue) {
    return typeof bgValue === 'string' && bgValue.startsWith('room:');
}

function drawRoomBackdrop(ctx, width, height, template) {
    const horizonY = Math.round(height * 0.64);
    const isCyclorama = template.roomStyle === 'cyclorama';

    // 1. Back Wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    wallGrad.addColorStop(0, template.wallTop);
    wallGrad.addColorStop(0.65, template.wallMid);
    wallGrad.addColorStop(1, template.wallBottom);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, horizonY + (isCyclorama ? 80 : 0));

    // 2. Overhead / Window Architectural Light on Wall
    const spotGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.22,
        width * 0.04,
        width * 0.5,
        height * 0.34,
        width * 0.58,
    );
    spotGrad.addColorStop(0, template.spotColor);
    spotGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // 3. Architectural Wall Details per Room Style
    if (!isCyclorama) {
        ctx.save();
        if (template.roomStyle === 'boutique') {
            // Classic Parisian / Luxury Boutique Wall Molding Panels
            ctx.strokeStyle = 'rgba(130, 108, 86, 0.22)';
            ctx.lineWidth = 3;
            const panelTop = Math.round(height * 0.09);
            const panelBottom = Math.round(horizonY - height * 0.075);
            const panels = [
                [0.06, 0.27],
                [0.31, 0.69],
                [0.73, 0.94],
            ];
            panels.forEach(([xStart, xEnd]) => {
                const px = Math.round(width * xStart);
                const pw = Math.round(width * (xEnd - xStart));
                ctx.strokeRect(px, panelTop, pw, panelBottom - panelTop);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(
                    px + 8,
                    panelTop + 8,
                    pw - 16,
                    panelBottom - panelTop - 16,
                );
                ctx.strokeStyle = 'rgba(130, 108, 86, 0.22)';
                ctx.lineWidth = 3;
            });

            // Subtle garment rack silhouette on far left/right edges
            ctx.strokeStyle = 'rgba(92, 74, 58, 0.18)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(width * 0.08, horizonY);
            ctx.lineTo(width * 0.08, height * 0.2);
            ctx.lineTo(width * 0.22, height * 0.2);
            ctx.lineTo(width * 0.22, horizonY);
            ctx.stroke();
        } else if (template.roomStyle === 'fitting') {
            // Vertical Japandi wood slats on side edges + soft sunlit window wash
            const slatColor = 'rgba(148, 134, 118, 0.16)';
            ctx.fillStyle = slatColor;
            for (let i = 0; i < 6; i++) {
                ctx.fillRect(width * (0.04 + i * 0.022), 0, 8, horizonY);
                ctx.fillRect(width * (0.85 + i * 0.022), 0, 8, horizonY);
            }
            // Soft diagonal sunlight band from left window
            const sunGrad = ctx.createLinearGradient(
                0,
                0,
                width * 0.65,
                horizonY,
            );
            sunGrad.addColorStop(0, 'rgba(255, 252, 245, 0.35)');
            sunGrad.addColorStop(1, 'rgba(255, 252, 245, 0)');
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(width * 0.42, 0);
            ctx.lineTo(width * 0.68, horizonY);
            ctx.lineTo(width * 0.14, horizonY);
            ctx.closePath();
            ctx.fill();
        } else if (template.roomStyle === 'runway') {
            // Vertical fluted architectural panels & subtle spotlight cone
            for (let x = 0; x < width; x += 48) {
                ctx.fillStyle =
                    x % 96 === 0
                        ? 'rgba(255, 255, 255, 0.025)'
                        : 'rgba(0, 0, 0, 0.12)';
                ctx.fillRect(x, 0, 22, horizonY);
            }
            const coneGrad = ctx.createLinearGradient(
                width * 0.5,
                0,
                width * 0.5,
                horizonY,
            );
            coneGrad.addColorStop(0, 'rgba(186, 214, 255, 0.22)');
            coneGrad.addColorStop(1, 'rgba(186, 214, 255, 0)');
            ctx.fillStyle = coneGrad;
            ctx.beginPath();
            ctx.moveTo(width * 0.36, 0);
            ctx.lineTo(width * 0.64, 0);
            ctx.lineTo(width * 0.82, horizonY);
            ctx.lineTo(width * 0.18, horizonY);
            ctx.closePath();
            ctx.fill();
        } else if (template.roomStyle === 'gallery') {
            // Clean architectural museum wall seams & recessed top skylight
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
            ctx.lineWidth = 2;
            [0.24, 0.76].forEach((ratio) => {
                ctx.beginPath();
                ctx.moveTo(width * ratio, 0);
                ctx.lineTo(width * ratio, horizonY);
                ctx.stroke();
            });
            // Subtle skylight bar at top
            const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.12);
            skyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            skyGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(width * 0.25, 0, width * 0.5, height * 0.12);
        } else if (template.roomStyle === 'loft') {
            // Architectural concrete form seams & tie holes
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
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

            // Subtle concrete tie-rod dots
            ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
            [0.1, 0.3, 0.5, 0.7, 0.9].forEach((rx) => {
                [0.25, 0.75].forEach((ry) => {
                    ctx.beginPath();
                    ctx.arc(width * rx, horizonY * ry, 4, 0, Math.PI * 2);
                    ctx.fill();
                });
            });
        } else if (template.roomStyle === 'living') {
            // Warm wainscoting + angled warm afternoon sunbeam
            const railY = Math.round(horizonY * 0.68);
            ctx.fillStyle = 'rgba(130, 108, 86, 0.08)';
            ctx.fillRect(0, railY, width, horizonY - railY);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.fillRect(0, railY, width, 3);

            const sunGrad = ctx.createLinearGradient(
                width,
                0,
                width * 0.3,
                horizonY,
            );
            sunGrad.addColorStop(0, 'rgba(255, 240, 205, 0.36)');
            sunGrad.addColorStop(1, 'rgba(255, 240, 205, 0)');
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.moveTo(width, 0);
            ctx.lineTo(width * 0.62, 0);
            ctx.lineTo(width * 0.34, horizonY);
            ctx.lineTo(width * 0.88, horizonY);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    // 4. Floor with Perspective Gradient
    if (isCyclorama) {
        // Seamless curved infinity cove transition
        const coveGrad = ctx.createLinearGradient(
            0,
            horizonY - 90,
            0,
            height,
        );
        coveGrad.addColorStop(0, 'rgba(245, 247, 250, 0)');
        coveGrad.addColorStop(0.28, template.wallBottom);
        coveGrad.addColorStop(0.55, template.floorTop);
        coveGrad.addColorStop(1, template.floorBottom);
        ctx.fillStyle = coveGrad;
        ctx.fillRect(0, horizonY - 90, width, height - (horizonY - 90));
    } else {
        const floorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        floorGrad.addColorStop(0, template.floorTop);
        floorGrad.addColorStop(1, template.floorBottom);
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        // Baseboard skirting + contact shadow along wall-floor junction
        const skirtH = Math.round(height * 0.022);
        ctx.fillStyle = template.accentLine;
        ctx.fillRect(0, horizonY - skirtH, width, skirtH);

        const seamShadow = ctx.createLinearGradient(
            0,
            horizonY,
            0,
            horizonY + 26,
        );
        seamShadow.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
        seamShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = seamShadow;
        ctx.fillRect(0, horizonY, width, 26);

        // Subtle perspective floor planks / tiles
        ctx.save();
        const isDark =
            template.roomStyle === 'runway' || template.roomStyle === 'loft';
        ctx.strokeStyle = isDark
            ? 'rgba(255, 255, 255, 0.05)'
            : 'rgba(60, 48, 36, 0.09)';
        ctx.lineWidth = 1.5;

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
        // Horizontal perspective depth lines
        [0.14, 0.34, 0.6, 0.9].forEach((step) => {
            const y = horizonY + (height - horizonY) * step;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        });
        ctx.restore();
    }

    // 5. Soft Center Floor Light Reflection + Subtle Grounding Shadow
    const floorGlow = ctx.createRadialGradient(
        width * 0.5,
        horizonY + (height - horizonY) * 0.42,
        width * 0.03,
        width * 0.5,
        horizonY + (height - horizonY) * 0.45,
        width * 0.42,
    );
    floorGlow.addColorStop(0, template.floorGlow);
    floorGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, horizonY - 40, width, height - horizonY + 40);

    // Subtle soft ambient occlusion pool under center subject
    const aoGrad = ctx.createRadialGradient(
        width * 0.5,
        horizonY + (height - horizonY) * 0.34,
        width * 0.02,
        width * 0.5,
        horizonY + (height - horizonY) * 0.34,
        width * 0.2,
    );
    aoGrad.addColorStop(0, 'rgba(0, 0, 0, 0.14)');
    aoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // 6. Gentle Cinematic Vignette
    const vigGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        width * 0.32,
        width * 0.5,
        height * 0.5,
        width * 0.78,
    );
    vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vigGrad.addColorStop(
        1,
        template.roomStyle === 'runway' || template.roomStyle === 'loft'
            ? 'rgba(0, 0, 0, 0.42)'
            : 'rgba(15, 23, 42, 0.14)',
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
            canvas.height * 0.44,
            canvas.width * 0.08,
            canvas.width * 0.5,
            canvas.height * 0.5,
            canvas.width * 0.72,
        );
        gradient.addColorStop(0, template.inner);
        gradient.addColorStop(0.55, template.mid);
        gradient.addColorStop(1, template.outer);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    scene.background = texture;
}
