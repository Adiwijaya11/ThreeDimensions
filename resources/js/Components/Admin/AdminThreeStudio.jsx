import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
    applyObjectAppearance,
    applyStudioSceneBackground,
    getStudioLightingProfile,
    isRoomBackdrop,
} from '../../utils/studioBackdrop';

function inspectGltfScene(root, animations = []) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const materials = new Set();
    const textures = new Set();
    const objectNames = [];
    let meshCount = 0;
    let triangles = 0;

    root.traverse((child) => {
        if (child.name && objectNames.length < 24) {
            objectNames.push(child.name);
        }
        if (!child.isMesh) {
            return;
        }
        if (child.name === 'Studio_Floor_Mesh') {
            child.visible = false;
            return;
        }
        meshCount += 1;
        box.expandByObject(child);

        const geo = child.geometry;
        if (geo) {
            if (geo.index) {
                triangles += Math.round(geo.index.count / 3);
            } else if (geo.attributes?.position) {
                triangles += Math.round(geo.attributes.position.count / 3);
            }
        }

        const matList = Array.isArray(child.material)
            ? child.material
            : [child.material];
        matList.forEach((mat) => {
            if (!mat) {
                return;
            }
            materials.add(mat.uuid);
            Object.values(mat).forEach((val) => {
                if (val && val.isTexture) {
                    textures.add(val.uuid);
                }
            });
        });
    });

    if (box.isEmpty()) {
        box.setFromObject(root);
    }

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    return {
        size,
        center,
        metadata: {
            meshCount,
            materialCount: materials.size,
            textureCount: textures.size,
            triangles,
            boundingBox: {
                x: Number(size.x.toFixed(3)),
                y: Number(size.y.toFixed(3)),
                z: Number(size.z.toFixed(3)),
            },
            objectNames,
            animations: animations.map((clip, idx) => ({
                name: clip.name || `Animation ${idx + 1}`,
                duration: Number(clip.duration.toFixed(2)),
            })),
        },
    };
}

export default function AdminThreeStudio({
    glbUrl,
    viewerConfig,
    activeClipName,
    playbackState,
    onDetected,
    onCaptureCamera,
    lang = 'id',
}) {
    const containerRef = useRef(null);
    const pivotRef = useRef(null);
    const sceneRef = useRef(null);
    const rendererRef = useRef(null);
    const gridRef = useRef(null);
    const shadowFloorRef = useRef(null);
    const cameraRef = useRef(null);
    const controlsRef = useRef(null);
    const ambientRef = useRef(null);
    const directionalRef = useRef(null);
    const rimRef = useRef(null);
    const hemiRef = useRef(null);
    const mixerRef = useRef(null);
    const clipsRef = useRef([]);
    const actionRef = useRef(null);
    const onDetectedRef = useRef(onDetected);
    onDetectedRef.current = onDetected;

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    // Initialize Three.js scene & load GLB
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !glbUrl) {
            return;
        }

        let disposed = false;
        setLoading(true);
        setLoadError('');

        const scene = new THREE.Scene();
        sceneRef.current = scene;

        const width = container.clientWidth || 640;
        const height = container.clientHeight || 420;

        const camera = new THREE.PerspectiveCamera(
            38,
            width / height,
            0.01,
            150,
        );
        const camPos = viewerConfig?.cameraPosition ?? {
            x: 2.4,
            y: 1.5,
            z: 2.6,
        };
        camera.position.set(camPos.x, camPos.y, camPos.z);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
        });
        rendererRef.current = renderer;
        const initialProfile = getStudioLightingProfile(
            viewerConfig?.background,
        );
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = initialProfile.exposure;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.domElement.style.display = 'block';
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        // Realistic Studio IBL (Environment Reflections)
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        scene.environmentIntensity = initialProfile.envIntensity;
        roomEnv.dispose();
        pmremGenerator.dispose();

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enablePan = true;
        controls.screenSpacePanning = true;
        controls.minDistance = 0.15;
        controls.maxDistance = 18;
        controls.maxPolarAngle = Math.PI;
        const camTarget = viewerConfig?.cameraTarget ?? { x: 0, y: 0, z: 0 };
        controls.target.set(camTarget.x, camTarget.y, camTarget.z);
        controls.update();
        controlsRef.current = controls;

        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            viewerConfig?.ambientIntensity ?? 0.45,
        );
        scene.add(ambientLight);
        ambientRef.current = ambientLight;

        const hemiLight = new THREE.HemisphereLight(
            initialProfile.hemiSkyColor,
            initialProfile.hemiGroundColor,
            initialProfile.hemiIntensity,
        );
        scene.add(hemiLight);
        hemiRef.current = hemiLight;

        const keyLight = new THREE.DirectionalLight(
            initialProfile.keyColor,
            viewerConfig?.directionalIntensity ?? 1.85,
        );
        keyLight.position.set(3.6, 5.8, 3.8);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 25;
        scene.add(keyLight);
        directionalRef.current = keyLight;

        const fillLight = new THREE.DirectionalLight(0xe6f0ff, 0.28);
        fillLight.position.set(-4.2, 2.4, 2.6);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(
            initialProfile.rimColor,
            initialProfile.rimIntensity,
        );
        rimLight.position.set(-2.6, 3.8, -3.8);
        scene.add(rimLight);
        rimRef.current = rimLight;

        const isInitialRoom = isRoomBackdrop(viewerConfig?.background);
        const grid = new THREE.GridHelper(8, 16, 0x485365, 0x334155);
        grid.position.y = -0.8;
        grid.material.opacity = 0.3;
        grid.material.transparent = true;
        grid.visible = !isInitialRoom;
        scene.add(grid);
        gridRef.current = grid;

        // Soft 3D shadow-receiving floor plane for room templates
        const shadowFloorGeo = new THREE.PlaneGeometry(14, 14);
        const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.22 });
        const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
        shadowFloor.rotation.x = -Math.PI / 2;
        shadowFloor.position.y = -1.28;
        shadowFloor.receiveShadow = true;
        shadowFloor.visible = isInitialRoom;
        scene.add(shadowFloor);
        shadowFloorRef.current = shadowFloor;

        const pivot = new THREE.Group();
        pivotRef.current = pivot;
        scene.add(pivot);

        const loader = new GLTFLoader();
        loader.load(
            glbUrl,
            (gltf) => {
                if (disposed) {
                    return;
                }
                const root = gltf.scene;
                const { size, center, metadata } = inspectGltfScene(
                    root,
                    gltf.animations || [],
                );

                const maxDim = Math.max(size.x, size.y, size.z) || 1;
                const normalizeScale = 2.6 / maxDim;
                root.scale.setScalar(normalizeScale);
                root.position.set(
                    -center.x * normalizeScale,
                    -center.y * normalizeScale,
                    -center.z * normalizeScale,
                );

                pivot.add(root);
                applyObjectAppearance(
                    THREE,
                    pivot,
                    viewerConfig?.objectColor,
                    viewerConfig?.objectFinish,
                );

                if (gltf.animations && gltf.animations.length > 0) {
                    const mixer = new THREE.AnimationMixer(root);
                    mixerRef.current = mixer;
                    clipsRef.current = gltf.animations;
                } else {
                    mixerRef.current = null;
                    clipsRef.current = [];
                }

                setLoading(false);
                onDetectedRef.current?.(metadata);
            },
            undefined,
            (err) => {
                if (disposed) {
                    return;
                }
                console.error('[AdminThreeStudio] GLTFLoader error:', glbUrl, err);
                setLoading(false);
                setLoadError(
                    lang === 'id'
                        ? 'Gagal memuat file GLB/GLTF di Three.js.'
                        : 'Failed to load GLB/GLTF file in Three.js.',
                );
            },
        );

        const clock = new THREE.Clock();
        let frameId = 0;

        const animate = () => {
            if (disposed) {
                return;
            }
            frameId = window.requestAnimationFrame(animate);
            const delta = clock.getDelta();
            if (mixerRef.current) {
                mixerRef.current.update(delta);
            }
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const resizeObserver = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) {
                return;
            }
            const nextW = entry.contentRect.width;
            const nextH = entry.contentRect.height;
            if (nextW > 0 && nextH > 0) {
                camera.aspect = nextW / nextH;
                camera.updateProjectionMatrix();
                renderer.setSize(nextW, nextH);
            }
        });
        resizeObserver.observe(container);

        return () => {
            disposed = true;
            window.cancelAnimationFrame(frameId);
            resizeObserver.disconnect();
            controls.dispose();
            if (mixerRef.current) {
                mixerRef.current.stopAllAction();
            }
            pivot.traverse((child) => {
                if (child.isMesh) {
                    child.geometry?.dispose();
                    if (Array.isArray(child.material)) {
                        child.material.forEach((m) => m?.dispose());
                    } else {
                        child.material?.dispose();
                    }
                }
            });
            grid.geometry.dispose();
            grid.material.dispose();
            shadowFloorGeo.dispose();
            shadowFloorMat.dispose();
            envRT.dispose();
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [glbUrl]);

    // Apply transform, lighting, and background live
    useEffect(() => {
        if (!viewerConfig) {
            return;
        }
        if (pivotRef.current) {
            const pos = viewerConfig.position ?? { x: 0, y: 0, z: 0 };
            const rot = viewerConfig.rotation ?? { x: 0, y: 0, z: 0 };
            const scale = Number(viewerConfig.scale ?? 1) || 1;
            pivotRef.current.position.set(
                Number(pos.x) || 0,
                Number(pos.y) || 0,
                Number(pos.z) || 0,
            );
            pivotRef.current.rotation.set(
                THREE.MathUtils.degToRad(Number(rot.x) || 0),
                THREE.MathUtils.degToRad(Number(rot.y) || 0),
                THREE.MathUtils.degToRad(Number(rot.z) || 0),
            );
            pivotRef.current.scale.setScalar(scale);
        }
        const profile = getStudioLightingProfile(viewerConfig.background);

        if (ambientRef.current) {
            ambientRef.current.intensity =
                Number(viewerConfig.ambientIntensity ?? 0.45) || 0;
        }
        if (directionalRef.current) {
            directionalRef.current.intensity =
                Number(viewerConfig.directionalIntensity ?? 1.85) || 0;
            directionalRef.current.color.set(profile.keyColor);
        }
        if (rimRef.current) {
            rimRef.current.color.set(profile.rimColor);
            rimRef.current.intensity = profile.rimIntensity;
        }
        if (hemiRef.current) {
            hemiRef.current.color.set(profile.hemiSkyColor);
            hemiRef.current.groundColor.set(profile.hemiGroundColor);
            hemiRef.current.intensity = profile.hemiIntensity;
        }
        if (rendererRef.current) {
            rendererRef.current.toneMappingExposure = profile.exposure;
        }

        const isRoom = isRoomBackdrop(viewerConfig.background);
        if (sceneRef.current) {
            applyStudioSceneBackground(
                THREE,
                sceneRef.current,
                viewerConfig.background,
            );
            sceneRef.current.environmentIntensity = profile.envIntensity;
        }
        if (pivotRef.current) {
            applyObjectAppearance(
                THREE,
                pivotRef.current,
                viewerConfig.objectColor,
                viewerConfig.objectFinish,
            );
        }
        if (shadowFloorRef.current) {
            shadowFloorRef.current.visible = isRoom;
        }
        if (gridRef.current) {
            gridRef.current.visible = !isRoom;
        }
    }, [viewerConfig]);

    // Sync AnimationMixer clip, play/pause/stop, loop, and speed
    useEffect(() => {
        const mixer = mixerRef.current;
        const clips = clipsRef.current;
        if (!mixer || clips.length === 0) {
            return;
        }

        const animCfg = viewerConfig?.animation ?? {
            loop: true,
            speed: 1,
            autoplay: true,
        };
        const speed = Number(animCfg.speed ?? 1) || 1;
        mixer.timeScale = speed;

        const targetClip =
            clips.find((c) => c.name === activeClipName) ??
            clips.find((c) => c.name === animCfg.defaultClip) ??
            clips[0];

        if (!targetClip) {
            return;
        }

        if (playbackState === 'stopped') {
            mixer.stopAllAction();
            actionRef.current = null;
            return;
        }

        const currentAction = actionRef.current;
        let nextAction = currentAction;

        if (!currentAction || currentAction.getClip() !== targetClip) {
            mixer.stopAllAction();
            nextAction = mixer.clipAction(targetClip);
            nextAction.reset();
            nextAction.play();
            actionRef.current = nextAction;
        }

        nextAction.setLoop(
            animCfg.loop !== false ? THREE.LoopRepeat : THREE.LoopOnce,
            Infinity,
        );
        nextAction.clampWhenFinished = animCfg.loop === false;
        nextAction.paused = playbackState === 'paused';
    }, [
        activeClipName,
        playbackState,
        viewerConfig?.animation?.loop,
        viewerConfig?.animation?.speed,
        viewerConfig?.animation?.defaultClip,
        loading,
    ]);

    const handleZoom = (factor) => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) {
            return;
        }
        const offset = camera.position.clone().sub(controls.target);
        const nextLen = Math.min(
            controls.maxDistance,
            Math.max(controls.minDistance, offset.length() * factor),
        );
        offset.setLength(nextLen);
        camera.position.copy(controls.target).add(offset);
        controls.update();
    };

    const handleResetCamera = () => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) {
            return;
        }
        camera.position.set(2.4, 1.5, 2.6);
        controls.target.set(0, 0, 0);
        controls.update();
    };

    const handleSaveCameraAngle = () => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        const renderer = rendererRef.current;
        const scene = sceneRef.current;
        const grid = gridRef.current;

        if (!camera || !controls || !onCaptureCamera) {
            return;
        }

        let thumbnailBlob = null;
        if (renderer && scene) {
            const prevGridVisible = grid ? grid.visible : true;
            const prevPixelRatio = renderer.getPixelRatio();
            const prevSize = new THREE.Vector2();
            renderer.getSize(prevSize);
            const prevAspect = camera.aspect;

            const captureWidth = 1280;
            const captureHeight = 960;

            if (grid) {
                grid.visible = false;
            }

            // Render 1 crisp 4:3 HD frame off-layout (updateStyle = false avoids viewport flicker)
            renderer.setPixelRatio(1);
            renderer.setSize(captureWidth, captureHeight, false);
            camera.aspect = captureWidth / captureHeight;
            camera.updateProjectionMatrix();
            renderer.render(scene, camera);

            try {
                const dataUrl = renderer.domElement.toDataURL('image/png');
                const byteString = atob(dataUrl.split(',')[1] || '');
                const bytes = new Uint8Array(byteString.length);
                for (let i = 0; i < byteString.length; i++) {
                    bytes[i] = byteString.charCodeAt(i);
                }
                thumbnailBlob = new Blob([bytes], { type: 'image/png' });
            } catch {
                thumbnailBlob = null;
            }

            // Restore live viewport dimensions and grid immediately
            camera.aspect = prevAspect;
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(prevPixelRatio);
            renderer.setSize(
                Math.max(1, prevSize.x),
                Math.max(1, prevSize.y),
                false,
            );
            if (grid) {
                grid.visible = prevGridVisible;
            }
            renderer.render(scene, camera);
        }

        onCaptureCamera({
            cameraPosition: {
                x: Number(camera.position.x.toFixed(2)),
                y: Number(camera.position.y.toFixed(2)),
                z: Number(camera.position.z.toFixed(2)),
            },
            cameraTarget: {
                x: Number(controls.target.x.toFixed(2)),
                y: Number(controls.target.y.toFixed(2)),
                z: Number(controls.target.z.toFixed(2)),
            },
            thumbnailBlob,
        });
    };

    return (
        <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-[#DCE4F0] bg-[#EDF2F8] sm:h-[430px] dark:border-td-surface dark:bg-td-canvas">
            <div
                ref={containerRef}
                onDoubleClick={handleResetCamera}
                className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
            />

            {loading && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-td-canvas/30 backdrop-blur-xs">
                    <span className="rounded-full border border-[#DCE4F0] bg-white/95 px-4 py-1.5 text-xs font-semibold text-td-canvas shadow-sm dark:border-td-steel dark:bg-td-surface/95 dark:text-td-ink">
                        {lang === 'id'
                            ? 'Memuat & menganalisis model 3D...'
                            : 'Loading & inspecting 3D model...'}
                    </span>
                </div>
            )}

            {loadError && (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
                    <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#2A171B] dark:text-[#FCA5A5]">
                        {loadError}
                    </p>
                </div>
            )}

            {/* Top-left Camera Capture Button */}
            <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
                <button
                    type="button"
                    onClick={handleSaveCameraAngle}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white/90 px-3 text-[11px] font-semibold text-td-canvas shadow-xs backdrop-blur-xs transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                >
                    {lang === 'id' ? 'Simpan Posisi Kamera' : 'Capture Camera'}
                </button>
            </div>

            {/* Bottom-right Zoom & Reset Controls */}
            <div className="absolute right-3 bottom-3 z-10 flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => handleZoom(0.75)}
                    title="Zoom in"
                    aria-label="Zoom in"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white/90 text-sm font-bold text-td-canvas shadow-xs backdrop-blur-xs hover:border-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright"
                >
                    +
                </button>
                <button
                    type="button"
                    onClick={() => handleZoom(1.3)}
                    title="Zoom out"
                    aria-label="Zoom out"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white/90 text-sm font-bold text-td-canvas shadow-xs backdrop-blur-xs hover:border-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright"
                >
                    &minus;
                </button>
                <button
                    type="button"
                    onClick={handleResetCamera}
                    title={lang === 'id' ? 'Reset kamera' : 'Reset camera'}
                    aria-label={lang === 'id' ? 'Reset kamera' : 'Reset camera'}
                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white/90 px-2.5 text-[11px] font-semibold text-td-canvas shadow-xs backdrop-blur-xs hover:border-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}
