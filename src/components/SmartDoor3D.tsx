import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Lock, LockOpen, ShieldAlert, Fingerprint } from 'lucide-react';

interface SmartDoor3DProps {
  locked: boolean;
  open: boolean;
  lockdown?: boolean;
  compact?: boolean;
  label?: string;
  onToggleLock?: () => void;
  className?: string;
}

function drawKeypadCanvas(
  canvas: HTMLCanvasElement,
  locked: boolean,
  open: boolean,
  lockdown: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Obsidian glass backplate
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#071326');
  grad.addColorStop(1, '#02070f');
  ctx.fillStyle = grad;
  ctx.roundRect(0, 0, w, h, 24);
  ctx.fill();

  const accent = lockdown ? '#ff3b5c' : open ? '#fbbf24' : locked ? '#00d9ff' : '#34d399';
  const statusText = lockdown ? 'LOCKDOWN' : open ? 'OPEN' : locked ? 'LOCKED' : 'UNLOCKED';

  // Glowing border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.roundRect(4, 4, w - 8, h - 8, 22);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Status pill
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.roundRect(24, 24, w - 48, 42, 12);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.font = 'bold 20px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(statusText, w / 2, 46);

  // Fingerprint ring icon
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 10;
  for (let r = 10; r <= 34; r += 8) {
    ctx.beginPath();
    ctx.arc(w / 2, 122, r, Math.PI * 0.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();

  // Digital keypad grid
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const startX = 48;
  const startY = 190;
  const gapX = 56;
  const gapY = 48;
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  keys.forEach((k, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = startX + col * gapX;
    const y = startY + row * gapY;
    ctx.fillStyle = 'rgba(130, 195, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6f2ff';
    ctx.fillText(k, x, y + 1);
  });

  // Bottom laser indicator
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 12;
  ctx.roundRect(w / 2 - 48, h - 32, 96, 6, 4);
  ctx.fill();
}

export const SmartDoor3D: React.FC<SmartDoor3DProps> = ({
  locked,
  open,
  lockdown = false,
  compact = false,
  label,
  onToggleLock,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ locked, open, lockdown });
  stateRef.current = { locked, open, lockdown };

  const keypadCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const keypadTexRef = useRef<THREE.CanvasTexture | null>(null);
  const accentMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const pointLightRef = useRef<THREE.PointLight | null>(null);

  // Update keypad canvas & glow color whenever state changes
  useEffect(() => {
    if (keypadCanvasRef.current && keypadTexRef.current) {
      drawKeypadCanvas(keypadCanvasRef.current, locked, open, lockdown);
      keypadTexRef.current.needsUpdate = true;
    }
    const targetHex = lockdown ? 0xff3b5c : open ? 0xfbbf24 : locked ? 0x00d9ff : 0x34d399;
    accentMaterialsRef.current.forEach((mat) => {
      mat.color.setHex(targetHex);
      mat.emissive.setHex(targetHex);
    });
    if (pointLightRef.current) {
      pointLightRef.current.color.setHex(targetHex);
    }
  }, [locked, open, lockdown]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 500;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0.35, 0.2, compact ? 6.6 : 6.15);
    camera.lookAt(0, 0.05, 0);

    // Lighting
    scene.add(new THREE.AmbientLight(0x88b4ff, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x176bff, 2.0);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const glowLight = new THREE.PointLight(
      stateRef.current.lockdown ? 0xff3b5c : stateRef.current.locked ? 0x00d9ff : 0x34d399,
      4.5,
      8
    );
    glowLight.position.set(0.8, 0.3, 1.8);
    scene.add(glowLight);
    pointLightRef.current = glowLight;

    // Master floating root group
    const root = new THREE.Group();
    scene.add(root);

    // Materials
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x0d1c33,
      metalness: 0.85,
      roughness: 0.26,
    });
    const doorMat = new THREE.MeshStandardMaterial({
      color: 0x10223d,
      metalness: 0.82,
      roughness: 0.22,
    });
    const inlayMat = new THREE.MeshStandardMaterial({
      color: 0x0a1628,
      metalness: 0.7,
      roughness: 0.35,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xcbe4ff,
      metalness: 0.96,
      roughness: 0.12,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d4f8a,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.58,
      transmission: 0.4,
      thickness: 0.2,
    });

    const initialAccent = stateRef.current.lockdown
      ? 0xff3b5c
      : stateRef.current.open
        ? 0xfbbf24
        : stateRef.current.locked
          ? 0x00d9ff
          : 0x34d399;

    const accentMat = new THREE.MeshStandardMaterial({
      color: initialAccent,
      emissive: initialAccent,
      emissiveIntensity: 1.8,
      metalness: 0.3,
      roughness: 0.15,
    });
    accentMaterialsRef.current = [accentMat];

    // Architectural door frame
    const frameW = 2.08;
    const frameH = 3.55;
    const frameD = 0.28;
    const jambT = 0.16;

    const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(jambT, frameH, frameD), frameMat);
    leftJamb.position.set(-frameW / 2 - jambT / 2 + 0.08, 0, 0);
    root.add(leftJamb);

    const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(jambT, frameH, frameD), frameMat);
    rightJamb.position.set(frameW / 2 + jambT / 2 - 0.08, 0, 0);
    root.add(rightJamb);

    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(frameW + jambT * 2 - 0.16, jambT + 0.05, frameD + 0.04), frameMat);
    topLintel.position.set(0, frameH / 2 + jambT / 2 - 0.05, 0);
    root.add(topLintel);

    // Glowing LED strips lining inner frame
    const stripGeoV = new THREE.BoxGeometry(0.026, frameH - 0.16, 0.026);
    const leftStrip = new THREE.Mesh(stripGeoV, accentMat);
    leftStrip.position.set(-frameW / 2 + 0.09, 0, 0.12);
    root.add(leftStrip);

    const rightStrip = new THREE.Mesh(stripGeoV, accentMat);
    rightStrip.position.set(frameW / 2 - 0.09, 0, 0.12);
    root.add(rightStrip);

    const topStrip = new THREE.Mesh(new THREE.BoxGeometry(frameW - 0.16, 0.026, 0.026), accentMat);
    topStrip.position.set(0, frameH / 2 - 0.08, 0.12);
    root.add(topStrip);

    // Glowing interior backdrop plane visible when door opens
    const interiorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW - 0.18, frameH - 0.12),
      new THREE.MeshBasicMaterial({ color: 0x06254a, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    interiorGlow.position.set(0, 0, -0.14);
    root.add(interiorGlow);

    // Door Hinge Pivot Group (positioned at left inner edge)
    const doorPivot = new THREE.Group();
    const leafW = 1.88;
    const leafH = 3.36;
    const leafD = 0.14;
    doorPivot.position.set(-leafW / 2, -0.02, 0.01);
    root.add(doorPivot);

    // Door leaf core
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, leafD), doorMat);
    doorLeaf.position.set(leafW / 2, 0, 0);
    doorPivot.add(doorLeaf);

    // Recessed armored panels
    const panelHeights = [0.85, 0.85, 0.75];
    const panelYs = [1.02, 0.0, -0.96];
    panelYs.forEach((py, i) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.06, panelHeights[i], 0.03), inlayMat);
      panel.position.set(leafW * 0.4, py, leafD / 2 + 0.008);
      doorPivot.add(panel);

      // Subtle glowing trim line per panel
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.016, 0.02), accentMat);
      trim.position.set(leafW * 0.4, py - panelHeights[i] / 2 + 0.04, leafD / 2 + 0.025);
      doorPivot.add(trim);
    });

    // Vertical smart glass slit with scanner
    const glassSlit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.72, 0.04), glassMat);
    glassSlit.position.set(leafW * 0.14, 0, leafD / 2 + 0.008);
    doorPivot.add(glassSlit);

    const scannerBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.05), accentMat);
    scannerBar.position.set(leafW * 0.14, 0, leafD / 2 + 0.02);
    doorPivot.add(scannerBar);

    // Overhead built-in smart camera module
    const camHousing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), frameMat);
    camHousing.position.set(leafW * 0.5, leafH / 2 - 0.19, leafD / 2 + 0.03);
    doorPivot.add(camHousing);
    const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.04, 24), accentMat);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(leafW * 0.5, leafH / 2 - 0.19, leafD / 2 + 0.068);
    doorPivot.add(camLens);

    // Digital Lock Keypad Screen (Dynamic Canvas Texture)
    const keypadCanvas = document.createElement('canvas');
    keypadCanvas.width = 256;
    keypadCanvas.height = 420;
    drawKeypadCanvas(keypadCanvas, stateRef.current.locked, stateRef.current.open, stateRef.current.lockdown);
    keypadCanvasRef.current = keypadCanvas;

    const keypadTex = new THREE.CanvasTexture(keypadCanvas);
    keypadTex.colorSpace = THREE.SRGBColorSpace;
    keypadTexRef.current = keypadTex;

    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.065), frameMat);
    lockBody.position.set(leafW - 0.3, 0.24, leafD / 2 + 0.035);
    doorPivot.add(lockBody);

    const lockScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.31, 0.51),
      new THREE.MeshBasicMaterial({ map: keypadTex })
    );
    lockScreen.position.set(leafW - 0.3, 0.24, leafD / 2 + 0.07);
    doorPivot.add(lockScreen);

    // Futuristic vertical metallic handle bar
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.92, 20), chromeMat);
    handleBar.position.set(leafW - 0.26, -0.58, leafD / 2 + 0.11);
    doorPivot.add(handleBar);
    [-0.28, -0.88].forEach((hy) => {
      const standOff = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 16), chromeMat);
      standOff.rotation.x = Math.PI / 2;
      standOff.position.set(leafW - 0.26, hy, leafD / 2 + 0.055);
      doorPivot.add(standOff);
    });
    const handleLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.72, 0.012), accentMat);
    handleLed.position.set(leafW - 0.26, -0.58, leafD / 2 + 0.085);
    doorPivot.add(handleLed);

    // Motorized deadbolt cylinders (animate out when locked, retract when unlocked)
    const deadbolts: THREE.Mesh[] = [];
    [0.52, -0.52].forEach((by) => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.18, 18), chromeMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(leafW + (stateRef.current.locked ? 0.04 : -0.06), by, 0);
      doorPivot.add(bolt);
      deadbolts.push(bolt);
    });

    // Holographic pedestal base & orbital rings
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.82, 0.12, 48),
      new THREE.MeshStandardMaterial({ color: 0x09172b, metalness: 0.75, roughness: 0.3 })
    );
    pedestal.position.set(0, -1.84, 0);
    root.add(pedestal);

    const ringGeo1 = new THREE.TorusGeometry(1.66, 0.016, 12, 80);
    const ring1 = new THREE.Mesh(ringGeo1, accentMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.set(0, -1.76, 0);
    root.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.02, 0.008, 10, 96);
    const ring2 = new THREE.Mesh(
      ringGeo2,
      new THREE.MeshBasicMaterial({ color: 0x176bff, transparent: true, opacity: 0.55 })
    );
    ring2.rotation.x = Math.PI / 2 + 0.18;
    ring2.position.set(0, -1.72, 0);
    root.add(ring2);

    // Floating energy particles around the door
    const pCount = 55;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.65 + Math.random() * 0.95;
      pPositions[i * 3] = Math.cos(ang) * rad;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
      pPositions[i * 3 + 2] = Math.sin(ang) * rad * 0.55;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x00d9ff, size: 0.045, transparent: true, opacity: 0.75 });
    const particleCloud = new THREE.Points(pGeo, pMat);
    root.add(particleCloud);

    // Pointer interactivity
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerleave', onLeave);

    const onResize = () => {
      const nw = container.clientWidth || 420;
      const nh = container.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId = 0;
    let t = 0;
    const animate = () => {
      t += 0.016;

      // Smooth pointer parallax
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      root.rotation.y = -0.24 + pointer.x * 0.34 + Math.sin(t * 0.45) * 0.06;
      root.rotation.x = pointer.y * 0.1 + Math.sin(t * 0.35) * 0.02;
      root.position.y = Math.sin(t * 1.1) * 0.06;

      // Door open/close smooth swing
      const targetAngle = stateRef.current.open ? -1.08 : 0;
      doorPivot.rotation.y += (targetAngle - doorPivot.rotation.y) * 0.085;

      // Deadbolt extension/retraction
      const boltTarget = stateRef.current.locked ? leafW + 0.055 : leafW - 0.08;
      deadbolts.forEach((b) => {
        b.position.x += (boltTarget - b.position.x) * 0.14;
      });

      // Vertical biometric laser sweep
      scannerBar.position.y = Math.sin(t * 1.8) * 1.18;

      // Rotate outer ring & particle cloud
      ring2.rotation.z = t * 0.25;
      particleCloud.rotation.y = t * 0.12;

      // Pulse glow slightly in lockdown
      if (stateRef.current.lockdown) {
        accentMat.emissiveIntensity = 1.4 + Math.sin(t * 8) * 0.9;
      } else {
        accentMat.emissiveIntensity = 1.65 + Math.sin(t * 2) * 0.25;
      }

      renderer.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };
    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      pmrem.dispose();
      keypadTex.dispose();
      renderer.dispose();
    };
  }, [compact]);

  const statusText = lockdown ? 'LOCKDOWN' : open ? 'OPEN' : locked ? 'LOCKED' : 'UNLOCKED';
  const statusColor = lockdown
    ? 'text-rose-400 border-rose-400/50 bg-rose-500/15'
    : open
      ? 'text-amber-300 border-amber-400/50 bg-amber-500/15'
      : locked
        ? 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15'
        : 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15';

  if (webglError) {
    // Elegant 3D CSS perspective fallback if WebGL is unavailable
    return (
      <div className={`relative flex flex-col items-center justify-center ${className}`}>
        <div
          onClick={onToggleLock}
          className="relative flex h-[380px] w-[220px] cursor-pointer items-center justify-center rounded-2xl border-2 border-cyan-400/50 bg-gradient-to-br from-[#0e2444] to-[#050d1c] p-3 shadow-[0_0_50px_-10px_rgba(0,217,255,0.45)] transition-transform duration-700"
          style={{ perspective: '1000px' }}
        >
          <div
            className="relative h-full w-full rounded-xl border border-cyan-400/40 bg-gradient-to-b from-[#112848] to-[#071426] transition-transform duration-700"
            style={{ transformOrigin: 'left center', transform: open ? 'rotateY(-52deg)' : 'rotateY(0deg)' }}
          >
            <div className="absolute right-4 top-1/3 flex flex-col items-center gap-2 rounded-xl border border-cyan-400/50 bg-[#040B16]/90 px-3 py-4">
              {lockdown ? (
                <ShieldAlert className="h-6 w-6 text-rose-400" />
              ) : locked ? (
                <Lock className="h-6 w-6 text-cyan-400" />
              ) : (
                <LockOpen className="h-6 w-6 text-emerald-400" />
              )}
              <Fingerprint className="h-7 w-7 text-cyan-300/80" />
              <span className="text-[10px] font-bold tracking-widest text-white">{statusText}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      <div
        ref={mountRef}
        onClick={onToggleLock}
        className={`relative w-full ${compact ? 'h-[360px] sm:h-[400px]' : 'h-[410px] sm:h-[500px] lg:h-[540px]'} ${
          onToggleLock ? 'cursor-pointer' : 'cursor-grab'
        }`}
        title={onToggleLock ? 'Click to toggle lock state (simulated)' : 'Move cursor to tilt 3D Smart Door'}
      />
      {/* Floating status pill */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-[#061224]/80 px-4 py-1.5 backdrop-blur-md">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-widest ${statusColor}`}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              lockdown ? 'animate-ping bg-rose-400' : open ? 'bg-amber-300' : locked ? 'bg-cyan-400' : 'bg-emerald-400'
            }`}
          />
          {statusText}
        </span>
        {label && <span className="text-xs font-medium text-slate-300">{label}</span>}
      </div>
    </div>
  );
};
