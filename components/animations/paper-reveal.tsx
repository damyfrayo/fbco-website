"use client";

/**
 * Folded-letter reveal: a tri-folded sheet of paper unfolds as you scroll.
 * Ported from github.com/Animmaster/Driftime-Paper-Reveal- (Codegrid) -
 * original in _reference/driftime-paper-reveal.
 *
 * How it works: the HTML letter (children) is snapshotted with html2canvas-pro,
 * mapped onto three WebGL panels, and folded/unfolded with GSAP + ScrollTrigger.
 * The real HTML stays in the DOM (opacity 0) so it remains readable by screen
 * readers and search engines. With reduced motion or no WebGL, the plain
 * letter is shown instead.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { vertexShader, frontFragmentShader, backFragmentShader } from "./paper-reveal-shaders";

gsap.registerPlugin(ScrollTrigger);

const FOLDED_ANGLE = -Math.PI;
const LAYER_GAP = 1;
const BACK_BLEED = 2;
const UNFOLD_DURATION = 0.75;
const UNFOLD_EASE = "power2.inOut";
const STEP_LABELS = ["folded", "firstOpen", "open"] as const;
const FIRST_FOLD_AT = 0;
const SECOND_FOLD_AT = 0.2;

export function PaperReveal({
  children,
  aside,
  className,
  letterClassName,
}: {
  children: ReactNode;
  /** Optional content shown beside the letter on large screens (above it on phones). */
  aside?: ReactNode;
  className?: string;
  letterClassName?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const [layoutKey, setLayoutKey] = useState(0);

  // Rebuild the scene when the width changes (ignore mobile URL-bar height jitter).
  useEffect(() => {
    let width = window.innerWidth;
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (window.innerWidth !== width) {
          width = window.innerWidth;
          setLayoutKey((k) => k + 1);
        }
      }, 250);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const letter = letterRef.current;
    if (!section || !letter) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let teardown = () => {};

    (async () => {
      await document.fonts.ready;
      const { default: html2canvas } = await import("html2canvas-pro");
      if (disposed) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return; // no WebGL → keep the plain HTML letter
      }

      const dpr = Math.min(window.devicePixelRatio, 1.5);
      letter.style.opacity = "";
      const snapshot = await html2canvas(letter, {
        scale: dpr,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
      });
      if (disposed) {
        renderer.dispose();
        return;
      }

      const letterRect = letter.getBoundingClientRect();
      const sectionRect = section.getBoundingClientRect();
      const letterWidth = letterRect.width;
      const letterHeight = letterRect.height;
      const viewWidth = sectionRect.width;
      const viewHeight = sectionRect.height;

      letter.style.opacity = "0";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera();
      const cameraDistance = letterHeight * 1.5;
      const cameraNear = cameraDistance * 0.3;
      const cameraFar = cameraDistance * 2;

      const updateCamera = () => {
        const rect = section.getBoundingClientRect();
        const eyeY = THREE.MathUtils.clamp(
          rect.top + viewHeight / 2 - window.innerHeight / 2,
          -viewHeight / 2,
          viewHeight / 2,
        );
        camera.position.set(0, eyeY, cameraDistance);
        const s = cameraNear / cameraDistance;
        camera.projectionMatrix.makePerspective(
          (-viewWidth / 2) * s,
          (viewWidth / 2) * s,
          (viewHeight / 2 - eyeY) * s,
          (-viewHeight / 2 - eyeY) * s,
          cameraNear,
          cameraFar,
        );
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      };

      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(dpr);
      renderer.setSize(viewWidth, viewHeight);
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      Object.assign(canvas.style, { position: "absolute", top: "0", left: "0", pointerEvents: "none" });
      section.appendChild(canvas);

      const texture = new THREE.CanvasTexture(snapshot);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

      const frontMaterial = new THREE.ShaderMaterial({
        side: THREE.FrontSide,
        uniforms: { uTexture: { value: texture } },
        vertexShader,
        fragmentShader: frontFragmentShader,
      });
      const backMaterial = new THREE.ShaderMaterial({
        side: THREE.FrontSide,
        vertexShader,
        fragmentShader: backFragmentShader,
      });

      const panelHeight = letterHeight / 3;
      const backGeometry = new THREE.PlaneGeometry(letterWidth + BACK_BLEED * 2, panelHeight + BACK_BLEED * 2);
      const geometries: THREE.BufferGeometry[] = [backGeometry];

      const createPanel = (index: number) => {
        const frontGeometry = new THREE.PlaneGeometry(letterWidth, panelHeight);
        geometries.push(frontGeometry);
        const uvs = frontGeometry.attributes.uv;
        const vMin = 1 - (index + 1) / 3;
        for (let i = 0; i < uvs.count; i++) uvs.setY(i, vMin + uvs.getY(i) / 3);
        const back = new THREE.Mesh(backGeometry, backMaterial);
        back.rotation.y = Math.PI;
        const panel = new THREE.Group();
        panel.add(new THREE.Mesh(frontGeometry, frontMaterial), back);
        return panel;
      };

      const paper = new THREE.Group();
      paper.position.set(
        letterRect.left + letterWidth / 2 - (sectionRect.left + viewWidth / 2),
        sectionRect.top + viewHeight / 2 - (letterRect.top + letterHeight / 2),
        0,
      );
      scene.add(paper);

      const topPanel = createPanel(0);
      topPanel.position.y = letterHeight / 2 - panelHeight / 2;
      paper.add(topPanel);

      const topFold = new THREE.Group();
      topFold.position.y = letterHeight / 2 - panelHeight;
      paper.add(topFold);

      const middlePanel = createPanel(1);
      middlePanel.position.y = -panelHeight / 2;
      topFold.add(middlePanel);

      const bottomFold = new THREE.Group();
      bottomFold.position.y = -panelHeight;
      topFold.add(bottomFold);

      const bottomPanel = createPanel(2);
      bottomPanel.position.y = -panelHeight / 2;
      bottomFold.add(bottomPanel);

      topFold.rotation.x = FOLDED_ANGLE;
      bottomFold.rotation.x = FOLDED_ANGLE;

      const updateLayering = () => {
        const topAmount = topFold.rotation.x / FOLDED_ANGLE;
        const bottomAmount = bottomFold.rotation.x / FOLDED_ANGLE;
        middlePanel.position.z = -LAYER_GAP * 2 * topAmount;
        bottomFold.position.z = -LAYER_GAP * 2 * topAmount;
        bottomPanel.position.z = -LAYER_GAP * bottomAmount;
      };

      const timeline = gsap
        .timeline({ paused: true })
        .addLabel("folded")
        .to(topFold.rotation, { x: 0, duration: UNFOLD_DURATION, ease: UNFOLD_EASE })
        .addLabel("firstOpen")
        .to(bottomFold.rotation, { x: 0, duration: UNFOLD_DURATION, ease: UNFOLD_EASE })
        .addLabel("open");

      let currentStep = 0;
      let currentTween: gsap.core.Tween | null = null;
      const onProgress = (p: number) => {
        const step = p > SECOND_FOLD_AT ? 2 : p > FIRST_FOLD_AT ? 1 : 0;
        if (step === currentStep) return;
        currentStep = step;
        currentTween?.kill();
        currentTween = timeline.tweenTo(STEP_LABELS[step]);
      };

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top 70%",
        end: "bottom 80%",
        onUpdate: (self) => onProgress(self.progress),
      });
      onProgress(trigger.progress);

      // Only draw while the section is on (or near) screen.
      let onScreen = true;
      const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
        rootMargin: "200px 0px",
      });
      io.observe(section);

      const render = () => {
        if (!onScreen) return;
        updateCamera();
        updateLayering();
        renderer.render(scene, camera);
      };
      gsap.ticker.add(render);

      teardown = () => {
        gsap.ticker.remove(render);
        io.disconnect();
        trigger.kill();
        currentTween?.kill();
        timeline.kill();
        geometries.forEach((g) => g.dispose());
        frontMaterial.dispose();
        backMaterial.dispose();
        texture.dispose();
        renderer.dispose();
        canvas.remove();
        letter.style.opacity = "";
      };
    })();

    return () => {
      disposed = true;
      teardown();
    };
  }, [layoutKey]);

  return (
    <section ref={sectionRef} data-paper-reveal className={cn("relative w-full overflow-hidden px-container py-20 md:py-28", className)}>
      <div className={cn("mx-auto grid max-w-7xl items-center gap-12", aside && "lg:grid-cols-[1fr_1.15fr] lg:gap-20")}>
        {aside && <div className="relative">{aside}</div>}
        <div
          ref={letterRef}
          className={cn(
            "flex w-full flex-col gap-5 bg-white px-7 py-14 font-serif text-[#141414] sm:px-12 sm:py-16",
            !aside && "mx-auto max-w-3xl",
            letterClassName,
          )}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
