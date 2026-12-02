import React, { useEffect, useRef, useState } from "react";
import {
  FaHtml5,
  FaCss3Alt,
  FaReact,
  FaNodeJs,
  FaGithub,
  FaServer,
  FaFigma,
} from "react-icons/fa";
import { SiJavascript, SiTailwindcss, SiExpress, SiMongodb } from "react-icons/si";

const ORBIT_STACK = [
  { id: "react", name: "React.js", role: "Frontend UI", icon: FaReact },
  { id: "node", name: "Node.js", role: "Runtime", icon: FaNodeJs },
  { id: "express", name: "Express", role: "API Layer", icon: SiExpress },
  { id: "mongo", name: "MongoDB", role: "Database", icon: SiMongodb },
  { id: "js", name: "JavaScript", role: "ES2024", icon: SiJavascript },
  { id: "tailwind", name: "Tailwind", role: "Design Sys", icon: SiTailwindcss },
  { id: "api", name: "REST API", role: "Architecture", icon: FaServer },
  { id: "github", name: "GitHub", role: "CI / Git", icon: FaGithub },
  { id: "css", name: "CSS3", role: "Motion", icon: FaCss3Alt },
  { id: "html", name: "HTML5", role: "Semantic", icon: FaHtml5 },
  { id: "figma", name: "Figma", role: "Prototyping", icon: FaFigma },
];

const TILT_RAD = -0.24;
const COS_T = Math.cos(TILT_RAD);
const SIN_T = Math.sin(TILT_RAD);

const CodeWindow = () => {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const degRef = useRef(null);
  const hoveredRef = useRef(false);
  const angleRef = useRef(0.35);
  const targetOffsetRef = useRef(0);
  const frontIdxRef = useRef(0);

  const [frontIdx, setFrontIdx] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId;
    let lastTime = performance.now();

    const positionCards = (baseAngle) => {
      const w = stage.clientWidth || 520;
      const rx = Math.min(w * 0.39, 232);
      const ry = rx * 0.43;
      const count = ORBIT_STACK.length;

      let bestIdx = 0;
      let bestDepth = -1;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const theta = baseAngle + (i / count) * Math.PI * 2;
        const ex = Math.cos(theta) * rx;
        const ey = Math.sin(theta) * ry;

        // Tilted 3D elliptical projection
        const x = ex * COS_T - ey * SIN_T;
        const y = ex * SIN_T + ey * COS_T;
        const depth = (Math.sin(theta) + 1) / 2; // 0 = back, 1 = front

        if (depth > bestDepth) {
          bestDepth = depth;
          bestIdx = i;
        }

        const scale = 0.62 + depth * 0.48;
        const opacity = 0.28 + depth * 0.72;
        const brightness = 0.64 + depth * 0.44;
        const zIndex = depth >= 0.48 ? Math.round(24 + depth * 24) : Math.round(4 + depth * 12);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.filter = `brightness(${brightness.toFixed(2)})`;
        el.classList.toggle("is-front", depth > 0.88);
      }

      if (bestIdx !== frontIdxRef.current) {
        frontIdxRef.current = bestIdx;
        setFrontIdx(bestIdx);
      }

      if (degRef.current) {
        const deg = Math.round((((baseAngle * 180) / Math.PI) % 360 + 360) % 360);
        degRef.current.textContent = `${String(deg).padStart(3, "0")}°`;
      }
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!reduceMotion) {
        if (Math.abs(targetOffsetRef.current) > 0.002) {
          const step = targetOffsetRef.current * Math.min(1, dt * 6);
          angleRef.current += step;
          targetOffsetRef.current -= step;
        } else {
          const speed = hoveredRef.current ? 0.14 : 0.42;
          angleRef.current += dt * speed;
        }
      }

      positionCards(angleRef.current);
      if (!reduceMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    positionCards(angleRef.current);
    if (!reduceMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const onResize = () => positionCards(angleRef.current);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Bring clicked card smoothly to front-center (theta = PI / 2)
  const focusCard = (idx) => {
    const count = ORBIT_STACK.length;
    const currentTheta = angleRef.current + (idx / count) * Math.PI * 2;
    const desired = Math.PI / 2;
    let diff = ((desired - currentTheta) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    targetOffsetRef.current = diff;
  };

  const onPointerMove = (e) => {
    if (!stageRef.current || window.innerWidth < 900) return;
    const r = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stageRef.current.style.setProperty("--tilt-rx", `${(-y * 8).toFixed(2)}deg`);
    stageRef.current.style.setProperty("--tilt-ry", `${(x * 10).toFixed(2)}deg`);
  };

  const onPointerLeave = () => {
    hoveredRef.current = false;
    if (!stageRef.current) return;
    stageRef.current.style.setProperty("--tilt-rx", "0deg");
    stageRef.current.style.setProperty("--tilt-ry", "0deg");
  };

  const activeItem = ORBIT_STACK[frontIdx];
  const ActiveIcon = activeItem.icon;

  return (
    <div
      className="orbit-stage"
      ref={stageRef}
      onPointerEnter={() => (hoveredRef.current = true)}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {/* Subtle architectural telemetry coordinates (inspired by reference video) */}
      <div className="orbit-hud-top mono" aria-hidden="true">
        <span>+ SYS.ORBIT</span>
        <span>
          AZIMUTH <b ref={degRef}>020°</b>
        </span>
      </div>

      <div className="orbit-hud-bottom mono" aria-hidden="true">
        <span>11 MODULES · ACTIVE</span>
        <span>MERN // FULL-STACK</span>
      </div>

      {/* Concentric tilted orbital track */}
      <div className="orbit-plane">
        <div className="orbit-track-wrap" aria-hidden="true">
          <div className="orbit-track orbit-track-outer" />
          <div className="orbit-track orbit-track-inner" />
        </div>

        {/* Central architectural IT core (cards pass behind in back arc & in front in front arc) */}
        <div className="orbit-core">
          <div className="orbit-core-ring" aria-hidden="true" />
          <div className="orbit-core-glow" aria-hidden="true" />

          <div className="orbit-core-inner">
            <span className="mono orbit-core-tag">
              <i className="pulse-dot" /> CORE STACK
            </span>

            <div className="orbit-core-icon" key={activeItem.id}>
              <ActiveIcon aria-hidden="true" />
            </div>

            <div className="orbit-core-meta" key={`${activeItem.id}-meta`}>
              <strong>{activeItem.name}</strong>
              <span className="mono">{activeItem.role}</span>
            </div>
          </div>
        </div>

        {/* 3D orbiting dark tech tiles */}
        <div className="orbit-cards" role="list" aria-label="Technology stack orbit">
          {ORBIT_STACK.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="listitem"
                ref={(el) => (cardRefs.current[idx] = el)}
                className="orbit-card"
                onClick={() => focusCard(idx)}
                aria-label={`${item.name} — ${item.role}`}
              >
                <span className="orbit-card-icon">
                  <Icon aria-hidden="true" />
                </span>
                <span className="orbit-card-name mono">{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CodeWindow;
