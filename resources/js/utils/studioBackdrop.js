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

export function getStudioLightingProfile() {
    return {
        keyColor: '#FFFFFF',
        rimColor: '#9CC4F5',
        rimIntensity: 0.95,
        hemiSkyColor: '#EEF4FA',
        hemiGroundColor: '#3B4556',
        hemiIntensity: 0.4,
        exposure: 0.93,
        envIntensity: 0.42,
    };
}

export function applyStudioSceneBackground(_THREE, scene) {
    if (!scene) {
        return;
    }

    if (scene.background && scene.background.isTexture) {
        scene.background.dispose();
    }

    // Always use transparent empty background so every card & viewer matches the default card surface
    scene.background = null;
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
