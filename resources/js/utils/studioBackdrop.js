export const STUDIO_BG_TEMPLATES = [
    {
        id: 'gradient:studio-daylight',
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
        label: 'Obsidian Rim',
        subtitle: 'Spotlight gelap dramatis',
        inner: '#2A3447',
        mid: '#181E29',
        outer: '#0B0F17',
        ambientIntensity: 0.95,
        directionalIntensity: 2.55,
    },
    {
        id: 'gradient:arctic-frost',
        label: 'Arctic Frost',
        subtitle: 'Biru es modern & bersih',
        inner: '#F0F7FF',
        mid: '#D7E9FD',
        outer: '#A8CFF8',
        ambientIntensity: 1.3,
        directionalIntensity: 2.0,
    },
    {
        id: 'gradient:warm-clay',
        label: 'Warm Clay',
        subtitle: 'Hangat lembut untuk karakter',
        inner: '#FFFBF5',
        mid: '#F5EBDD',
        outer: '#E2D0BC',
        ambientIntensity: 1.2,
        directionalIntensity: 2.2,
    },
    {
        id: 'gradient:cyber-dusk',
        label: 'Cyber Dusk',
        subtitle: 'Indigo malam kontras tinggi',
        inner: '#25314D',
        mid: '#161D35',
        outer: '#0D1024',
        ambientIntensity: 1.0,
        directionalIntensity: 2.4,
    },
];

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
        scene.background = new THREE.Color(bgValue);
        return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        scene.background = new THREE.Color(template.mid);
        return;
    }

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

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    scene.background = texture;
}
