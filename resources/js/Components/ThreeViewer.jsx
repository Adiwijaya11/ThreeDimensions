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
} from '../utils/studioBackdrop';

function createFallbackGroup() {
    const group = new THREE.Group();

    const knotGeo = new THREE.TorusKnotGeometry(0.72, 0.24, 128, 24);
    const knotMat = new THREE.MeshStandardMaterial({
        color: 0x458dcc,
        metalness: 0.55,
        roughness: 0.25,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.position.y = 0.2;
    knotMesh.castShadow = true;
    knotMesh.userData.originalMaterial = knotMat;
    group.add(knotMesh);

    const baseGeo = new THREE.CylinderGeometry(1.05, 1.15, 0.14, 48);
    const baseMat = new THREE.MeshStandardMaterial({
        color: 0x272d39,
        metalness: 0.35,
        roughness: 0.55,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.85;
    baseMesh.receiveShadow = true;
    baseMesh.userData.originalMaterial = baseMat;
    group.add(baseMesh);

    return group;
}

function normalizeAndStoreMaterials(root) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    root.traverse((child) => {
        if (child.isMesh) {
            if (child.name === 'Studio_Floor_Mesh') {
                child.visible = false;
                return;
            }
            child.castShadow = true;
            child.receiveShadow = true;
            child.userData.originalMaterial = child.material;
            box.expandByObject(child);
        }
    });

    if (box.isEmpty()) {
        box.setFromObject(root);
    }

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.6 / maxDim;

    root.scale.setScalar(scale);
    root.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
    );
}

function applyMaterialMode(group, viewMode, wireframeMat, clayMat) {
    if (!group) {
        return;
    }
    group.traverse((child) => {
        if (!child.isMesh) {
            return;
        }
        if (viewMode === 'wireframe' && wireframeMat) {
            child.material = wireframeMat;
        } else if (viewMode === 'clay' && clayMat) {
            child.material = clayMat;
        } else if (child.userData.originalMaterial) {
            child.material = child.userData.originalMaterial;
        }
    });
}

export default function ThreeViewer({
    previewGlbUrl,
    viewerConfig,
    viewMode = 'shaded',
    theme = 'dark',
    onReady,
}) {
    const containerRef = useRef(null);
    const modelGroupRef = useRef(null);
    const wireframeMatRef = useRef(null);
    const clayMatRef = useRef(null);
    const controlsRef = useRef(null);
    const cameraRef = useRef(null);
    const mixerRef = useRef(null);
    const actionRef = useRef(null);
    const viewModeRef = useRef(viewMode);
    viewModeRef.current = viewMode;

    const [hasAnimations, setHasAnimations] = useState(false);
    const [isPlaying, setIsPlaying] = useState(
        viewerConfig?.animation?.autoplay !== false,
    );

    const defaultCamPos = viewerConfig?.cameraPosition ?? {
        x: 2.4,
        y: 1.5,
        z: 2.6,
    };
    const defaultCamTarget = viewerConfig?.cameraTarget ?? { x: 0, y: 0, z: 0 };

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        let disposed = false;
        const scene = new THREE.Scene();

        applyStudioSceneBackground(THREE, scene, viewerConfig?.background);

        const width = container.clientWidth || 600;
        const height = container.clientHeight || 380;

        const camera = new THREE.PerspectiveCamera(
            38,
            width / height,
            0.01,
            150,
        );
        camera.position.set(
            Number(defaultCamPos.x) || 2.4,
            Number(defaultCamPos.y) || 1.5,
            Number(defaultCamPos.z) || 2.6,
        );
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
        });
        const profile = getStudioLightingProfile(viewerConfig?.background);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = profile.exposure;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.domElement.style.display = 'block';
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
        scene.environment = envRT.texture;
        scene.environmentIntensity = profile.envIntensity;
        roomEnv.dispose();
        pmremGenerator.dispose();

        const controls = new OrbitControls(camera, renderer.domElement);
        controlsRef.current = controls;
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enablePan = true;
        controls.screenSpacePanning = true;
        controls.zoomSpeed = 1.25;
        controls.rotateSpeed = 0.9;
        controls.minDistance = 0.18;
        controls.maxDistance = 16;
        controls.maxPolarAngle = Math.PI;
        controls.target.set(
            Number(defaultCamTarget.x) || 0,
            Number(defaultCamTarget.y) || 0,
            Number(defaultCamTarget.z) || 0,
        );
        controls.update();

        // Studio lighting from persisted config + backdrop profile
        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            Number(viewerConfig?.ambientIntensity ?? 0.45),
        );
        scene.add(ambientLight);

        const hemiLight = new THREE.HemisphereLight(
            profile.hemiSkyColor,
            profile.hemiGroundColor,
            profile.hemiIntensity,
        );
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(
            profile.keyColor,
            Number(viewerConfig?.directionalIntensity ?? 1.85),
        );
        keyLight.position.set(3.6, 5.8, 3.8);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xe6f0ff, 0.28);
        fillLight.position.set(-4.2, 2.4, 2.6);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(
            profile.rimColor,
            profile.rimIntensity,
        );
        rimLight.position.set(-2.6, 3.8, -3.8);
        scene.add(rimLight);

        const isRoom = isRoomBackdrop(viewerConfig?.background);
        const gridColor = theme === 'dark' ? 0x364154 : 0xc5d3e6;
        const grid = new THREE.GridHelper(8, 16, gridColor, gridColor);
        grid.position.y = -0.8;
        grid.material.opacity = 0.28;
        grid.material.transparent = true;
        grid.visible = !isRoom;
        scene.add(grid);

        const shadowFloorGeo = new THREE.PlaneGeometry(14, 14);
        const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.22 });
        const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
        shadowFloor.rotation.x = -Math.PI / 2;
        shadowFloor.position.y = -1.28;
        shadowFloor.receiveShadow = true;
        shadowFloor.visible = isRoom;
        scene.add(shadowFloor);

        wireframeMatRef.current = new THREE.MeshBasicMaterial({
            color: 0x458dcc,
            wireframe: true,
        });

        clayMatRef.current = new THREE.MeshStandardMaterial({
            color: 0xd8dee8,
            metalness: 0.05,
            roughness: 0.85,
        });

        // Transform pivot applying persisted position, rotation, scale
        const pivot = new THREE.Group();
        const pos = viewerConfig?.position ?? { x: 0, y: 0, z: 0 };
        const rot = viewerConfig?.rotation ?? { x: 0, y: 0, z: 0 };
        const userScale = Number(viewerConfig?.scale ?? 1) || 1;
        pivot.position.set(
            Number(pos.x) || 0,
            Number(pos.y) || 0,
            Number(pos.z) || 0,
        );
        pivot.rotation.set(
            THREE.MathUtils.degToRad(Number(rot.x) || 0),
            THREE.MathUtils.degToRad(Number(rot.y) || 0),
            THREE.MathUtils.degToRad(Number(rot.z) || 0),
        );
        pivot.scale.setScalar(userScale);
        scene.add(pivot);

        const clock = new THREE.Clock();
        let frameId = 0;
        let signaledReady = false;

        const startRenderLoop = () => {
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
                if (!signaledReady) {
                    signaledReady = true;
                    onReady?.();
                }
            };
            animate();
        };

        if (previewGlbUrl) {
            const loader = new GLTFLoader();
            loader.load(
                previewGlbUrl,
                (gltf) => {
                    if (disposed) {
                        return;
                    }
                    const modelRoot = gltf.scene;
                    normalizeAndStoreMaterials(modelRoot);
                    applyObjectAppearance(
                        THREE,
                        modelRoot,
                        viewerConfig?.objectColor,
                        viewerConfig?.objectFinish,
                    );
                    applyMaterialMode(
                        modelRoot,
                        viewModeRef.current,
                        wireframeMatRef.current,
                        clayMatRef.current,
                    );
                    modelGroupRef.current = modelRoot;
                    pivot.add(modelRoot);

                    if (gltf.animations && gltf.animations.length > 0) {
                        const animCfg = viewerConfig?.animation ?? {};
                        const mixer = new THREE.AnimationMixer(modelRoot);
                        mixer.timeScale = Number(animCfg.speed ?? 1) || 1;
                        const clip =
                            gltf.animations.find(
                                (c) => c.name === animCfg.defaultClip,
                            ) ?? gltf.animations[0];
                        const action = mixer.clipAction(clip);
                        action.setLoop(
                            animCfg.loop !== false
                                ? THREE.LoopRepeat
                                : THREE.LoopOnce,
                            Infinity,
                        );
                        action.clampWhenFinished = animCfg.loop === false;
                        action.play();
                        const shouldAutoplay = animCfg.autoplay !== false;
                        action.paused = !shouldAutoplay;
                        mixerRef.current = mixer;
                        actionRef.current = action;
                        setHasAnimations(true);
                        setIsPlaying(shouldAutoplay);
                    } else {
                        setHasAnimations(false);
                    }

                    startRenderLoop();
                },
                undefined,
                () => {
                    if (disposed) {
                        return;
                    }
                    const fallback = createFallbackGroup();
                    modelGroupRef.current = fallback;
                    pivot.add(fallback);
                    startRenderLoop();
                },
            );
        } else {
            const fallback = createFallbackGroup();
            applyMaterialMode(
                fallback,
                viewModeRef.current,
                wireframeMatRef.current,
                clayMatRef.current,
            );
            modelGroupRef.current = fallback;
            pivot.add(fallback);
            startRenderLoop();
        }

        const resizeObserver = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) {
                return;
            }
            const nextWidth = entry.contentRect.width;
            const nextHeight = entry.contentRect.height;
            if (nextWidth > 0 && nextHeight > 0) {
                camera.aspect = nextWidth / nextHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(nextWidth, nextHeight);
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
            if (modelGroupRef.current) {
                modelGroupRef.current.traverse((child) => {
                    if (child.isMesh) {
                        child.geometry?.dispose();
                        const orig = child.userData.originalMaterial;
                        if (Array.isArray(orig)) {
                            orig.forEach((m) => m?.dispose());
                        } else {
                            orig?.dispose();
                        }
                    }
                });
            }
            wireframeMatRef.current?.dispose();
            clayMatRef.current?.dispose();
            grid.geometry.dispose();
            grid.material.dispose();
            shadowFloorGeo.dispose();
            shadowFloorMat.dispose();
            envRT.dispose();
            if (scene.background && scene.background.isTexture) {
                scene.background.dispose();
            }
            renderer.dispose();

            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, [previewGlbUrl, theme, JSON.stringify(viewerConfig ?? {})]);

    // Update Three.js materials live when viewMode switches
    useEffect(() => {
        applyMaterialMode(
            modelGroupRef.current,
            viewMode,
            wireframeMatRef.current,
            clayMatRef.current,
        );
    }, [viewMode]);

    const handleZoom = (factor) => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) {
            return;
        }
        const offset = camera.position.clone().sub(controls.target);
        const nextLength = Math.min(
            controls.maxDistance,
            Math.max(controls.minDistance, offset.length() * factor),
        );
        offset.setLength(nextLength);
        camera.position.copy(controls.target).add(offset);
        controls.update();
    };

    const handleResetView = () => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) {
            return;
        }
        camera.position.set(
            Number(defaultCamPos.x) || 2.4,
            Number(defaultCamPos.y) || 1.5,
            Number(defaultCamPos.z) || 2.6,
        );
        controls.target.set(
            Number(defaultCamTarget.x) || 0,
            Number(defaultCamTarget.y) || 0,
            Number(defaultCamTarget.z) || 0,
        );
        controls.update();
    };

    const handleToggleAnimation = () => {
        const action = actionRef.current;
        if (!action) {
            return;
        }
        const nextPlaying = !isPlaying;
        action.paused = !nextPlaying;
        setIsPlaying(nextPlaying);
    };

    return (
        <div className="relative h-full w-full">
            <div
                ref={containerRef}
                onDoubleClick={handleResetView}
                className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
            />
            <div className="absolute right-3 bottom-16 z-20 flex flex-col gap-1.5 sm:right-4 sm:bottom-16">
                {hasAnimations && (
                    <button
                        type="button"
                        onClick={handleToggleAnimation}
                        aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
                        title={isPlaying ? 'Pause animation' : 'Play animation'}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-td-blue-bright bg-td-blue-bright text-xs font-bold text-td-canvas shadow-xs transition-colors hover:bg-[#5BA3E0]"
                    >
                        {isPlaying ? '❚❚' : '▶'}
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => handleZoom(0.76)}
                    aria-label="Zoom in"
                    title="Zoom in"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white/90 text-sm font-bold text-td-canvas shadow-xs backdrop-blur-xs transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                >
                    +
                </button>
                <button
                    type="button"
                    onClick={() => handleZoom(1.3)}
                    aria-label="Zoom out"
                    title="Zoom out"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white/90 text-sm font-bold text-td-canvas shadow-xs backdrop-blur-xs transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                >
                    &minus;
                </button>
                <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset camera"
                    title="Reset camera"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE4F0] bg-white/90 text-xs font-bold text-td-canvas shadow-xs backdrop-blur-xs transition-colors hover:border-td-blue hover:text-td-blue dark:border-td-steel/70 dark:bg-td-surface/90 dark:text-td-ink dark:hover:border-td-blue-bright dark:hover:text-td-blue-bright"
                >
                    ↺
                </button>
            </div>
        </div>
    );
}
