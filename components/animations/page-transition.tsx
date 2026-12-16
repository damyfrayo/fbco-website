"use client";

/**
 * WebGL shader page transition (noise wipe) from github.com/Hank-D-Tank/Shader-Transition.
 * The GLSL below is the original, unchanged. Only the rendering layer differs: plain three.js
 * instead of @react-three/fiber, which is lighter and avoids a WebGL context error R3F hit on
 * some machines (that error made the site silently skip the transition).
 *
 * Flow: TransitionLink click -> wipe sweeps up and covers the screen -> router.push while
 * covered -> wipe keeps sweeping up and reveals the new page. Mounted once in
 * app/(site)/layout.tsx, so only the public site animates; /admin stays instant.
 */
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import * as THREE from "three";
import gsap from "gsap";

// Brand colours (original demo used teal "#0f766e" -> "#99f6e4").
const COLOR_A = "#11103a";
const COLOR_B = "#2862aa";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uProgress;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.0 + vec2(13.7, 9.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 3.0;
    float t = uProgress * 3.14;

    vec2 warp = vec2(
      fbm(p + vec2(0.0, t * 0.2)),
      fbm(p + vec2(5.2, 1.3) - vec2(t * 0.15, 0.0))
    );
    float w = fbm(p + 0.9 * warp);

    float waves = sin(vUv.x * 6.0 + t) * 0.03 + sin(vUv.x * 13.0 - t) * 0.012;
    float wipe = vUv.y + (w - 0.5) * 0.3 + waves;

    float coverP = smoothstep(0.0, 0.55, uProgress);
    float clearP = smoothstep(0.45, 1.0, uProgress);
    float frontPos = coverP * 2.2 - 0.35;
    float backPos = clearP * 2.2 - 0.35;
    float covered = smoothstep(wipe - 0.1, wipe + 0.1, frontPos);
    float cleared = smoothstep(wipe - 0.1, wipe + 0.1, backPos);
    float band = covered - cleared;

    float dEdge = min(frontPos - wipe, wipe - backPos);
    float body = smoothstep(0.05, 0.6, dEdge);
    float hide = 1.0 - smoothstep(0.08, 0.18, abs(uProgress - 0.5));
    float alpha = band * mix(0.3, 1.0, max(body, hide));

    float tint = clamp(1.0 - body + (w - 0.5) * 0.4, 0.0, 1.0);
    vec3 color = mix(uColorA, uColorB, tint);
    color += 0.03 * vec3(sin(w * 8.0 + t), sin(w * 8.0 + t + 2.1), sin(w * 8.0 + t + 4.2));

    float frontGlow = 1.0 - smoothstep(0.0, 0.25, abs(frontPos - wipe));
    float backGlow = 1.0 - smoothstep(0.0, 0.25, abs(backPos - wipe));
    color += (frontGlow + backGlow) * 0.12;

    gl_FragColor = vec4(color, alpha);
  }
`;

const TransitionContext = createContext<{ navigate: (href: string) => void } | null>(null);

export function useTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransition must be used inside <TransitionProvider>");
  return ctx;
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const progress = useRef({ value: 0 });
  const renderRef = useRef<(() => void) | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // Set up the full-screen WebGL overlay once.
  useEffect(() => {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: false });
    } catch {
      return; // no WebGL: navigation still works, just without the wipe
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, { position: "fixed", inset: "0", zIndex: "500", pointerEvents: "none" });
    document.body.appendChild(canvas);

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      uniforms: {
        uProgress: { value: 0 },
        uColorA: { value: new THREE.Color(COLOR_A) },
        uColorB: { value: new THREE.Color(COLOR_B) },
      },
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(geometry, material));
    const camera = new THREE.Camera();

    const render = () => {
      material.uniforms.uProgress.value = progress.current.value;
      renderer.render(scene, camera);
    };
    renderRef.current = render;
    render();

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      render();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      renderRef.current = null;
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  const navigate = useCallback(
    (href: string) => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = new URL(href, window.location.href);
      const samePage = target.pathname === pathnameRef.current && !target.hash;
      if (reduceMotion || samePage || !renderRef.current) {
        router.push(href);
        return;
      }

      const v = progress.current.value;
      if (v > 0 && v < 0.9) return;

      gsap.killTweensOf(progress.current);
      progress.current.value = 0;

      gsap.to(progress.current, {
        value: 1,
        duration: 2,
        ease: "none",
        onUpdate: () => renderRef.current?.(),
        onComplete() {
          progress.current.value = 0;
          renderRef.current?.();
          window.dispatchEvent(new Event("transition:done"));
        },
      });
      gsap.delayedCall(0.9, () => router.push(href));
    },
    [router],
  );

  return <TransitionContext.Provider value={{ navigate }}>{children}</TransitionContext.Provider>;
}

/** Drop-in replacement for next/link on internal routes. */
export function TransitionLink({ href, onClick, ...rest }: ComponentProps<"a"> & { href: string }) {
  const { navigate } = useTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target === "_blank") return;
    e.preventDefault();
    navigate(href);
  };

  return <a href={href} onClick={handleClick} {...rest} />;
}
