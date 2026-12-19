import { useEffect, useRef, useState } from "react";
import "./Scenery.css";

export const scenes = ["云山", "潮汐", "落英", "流萤"];

export function chooseScene() {
  const previous = Number(sessionStorage.getItem("lastScene") ?? localStorage.getItem("lastScene") ?? -1);
  if (previous < 0 || previous >= scenes.length || !Number.isInteger(previous)) return Math.floor(Math.random() * scenes.length);
  return (previous + 1 + Math.floor(Math.random() * (scenes.length - 1))) % scenes.length;
}

function Mountains() {
  return (
          <svg className="landscape"  aria-hidden="true" viewBox="0 0 1440 400" preserveAspectRatio="none">
            <defs>
              <linearGradient id="mist" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".33" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g><path fill="url(#mist)" d="M0 115 Q58 128 106 86 T170 65 L204 96 Q225 90 255 124 T328 160 L362 144 Q391 123 448 181 T616 234 L786 263 L974 200 Q1003 178 1055 190 L1149 113 L1172 119 Q1198 121 1264 58 L1290 66 Q1330 55 1376 21 L1440 76 V400 H0Z"/></g>
            <g><path fill="url(#mist)" d="M0 44 L52 84 Q92 92 152 160 L211 188 Q230 175 268 214 T395 270 L530 320 L910 315 Q1050 252 1115 261 L1212 207 Q1266 161 1310 166 L1391 120 L1440 139 V400 H0Z"/></g>
            <g><path fill="currentColor" opacity=".14" d="M0 189 Q56 209 106 264 L156 277 L247 331 L411 400 H0Z M1440 188 L1352 247 Q1320 237 1250 305 L1015 400 H1440Z"/></g>
          </svg>
  );
}

function Tide() {
  return (
    <svg className="tide" viewBox="0 0 1440 400" preserveAspectRatio="none">
      {[0, 1, 2, 3].map(i => (
        <g key={i} style={{ "--level": i * 44 + "px", "--period": 15 + i * 4 + "s" }}>
          <path fill="currentColor" fillOpacity=".085"
            d="M-480 78 Q-220 196 12 115 T510 130 T1010 110 T1510 95 T2010 155 V540 H-480Z" />
          {[0, 6, 15].map(y => <path key={y} transform={`translate(0 ${y})`}
            d="M-480 78 Q-220 196 12 115 T510 130 T1010 110 T1510 95 T2010 155"
            fill="none" stroke="currentColor" strokeOpacity=".24" strokeWidth=".9" />)}
        </g>
      ))}
    </svg>
  );
}

function Blossom() {
  return (
    <svg className="blossom" viewBox="0 0 430 380">
      <path fill="currentColor" d="M435 29Q374 68 326 75L239 137 175 154 102 212 43 231 103 216 179 161 250 144 329 85Q386 80 435 46Z"/>
      <path stroke="currentColor" fill="none" strokeWidth="3" d="M320 84Q237 95 194 62L127 54M259 125Q243 162 218 190L177 268M173 158L104 141 39 154M356 73Q318 127 336 213L318 246"/>
      {[[320,85],[240,90],[193,62],[129,54],[109,142],[62,151],[171,164],[103,211],[218,192],[180,259],[333,202],[319,244]].map(([x,y],i) =>
        <g key={i} transform={`translate(${x} ${y}) rotate(${i*23}) scale(${.52+i%3*.22})`}>
          {[0,72,144,216,288].map(angle => <ellipse key={angle} cy="-10" rx="8" ry="11" fill="var(--flower)" transform={`rotate(${angle})`} />)}
          <circle r="4" fill="#bb8241" />
        </g>)}
    </svg>
  );
}

export default function Scenery({ scene, paused }) {
  const root = useRef(null);
  const [points] = useState(() => Array.from({ length: 36 }, (_, i) => ({
    left: (i % 2 ? 100 : 0) + (i % 2 ? -1 : 1) * Math.random() * 34 + "%",
    top: Math.random() * 100 + "%",
    animationDelay: -Math.random() * 26 + "s",
    animationDuration: 10 + Math.random() * 16 + "s",
    "--size": 4 + Math.random() * 7 + "px",
  })));

  useEffect(() => {
    const layer = root.current;
    layer.getAnimations({ subtree: true }).forEach(animation => {
      if (animation instanceof CSSTransition) paused ? animation.pause() : animation.play();
    });
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let last = -Infinity;
    const move = event => {
      if (paused || media.matches || event.target.closest("button, a, input, .settings-container, [role=dialog]")) return;
      const now = performance.now();
      if (event.type === "pointermove" && now - last < (scene === 1 ? 220 : 45)) return;
      last = now;
      const x = event.clientX;
      const y = event.clientY;
      const dx = x / innerWidth - .5;
      const dy = y / innerHeight - .5;
      if (scene === 0) {
        layer.querySelector(".landscape").style.transform = `translate(${dx * 50}px, ${dy * 32}px) scale(1.06)`;
      } else if (scene === 1) {
        const ring = document.createElement("i");
        ring.className = "ripple";
        ring.style.left = x + "px";
        ring.style.top = y + "px";
        ring.onanimationend = () => ring.remove();
        if (layer.childElementCount > 10) layer.lastElementChild.remove();
        layer.append(ring);
      } else {
        const motes = Array.from(layer.querySelectorAll(".mote"));
        const positions = motes.map(el => [el.offsetLeft, el.offsetTop]);
        motes.forEach((el, i) => {
          const shift = scene === 2
            ? `translate(${dx * (95 + i % 5 * 40)}px, ${dy * 80}px)`
            : `translate(${(x - positions[i][0]) * (.12 + i % 4 * .06)}px, ${(y - positions[i][1]) * .24}px)`;
          el.style.transform = shift;
        });
      }
    };
    const reset = () => {
      layer.querySelectorAll(".mote, .landscape").forEach(el => el.style.removeProperty("transform"));
      layer.querySelectorAll(".ripple").forEach(el => el.remove());
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", move, { passive: true });
    media.addEventListener("change", reset);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", move);
      media.removeEventListener("change", reset);
    };
  }, [scene, paused]);

  return (
    <div ref={root} aria-hidden="true" className="scenery" data-scene={scene} data-paused={paused}>
      {scene === 0 && <Mountains />}
      {scene === 1 && <Tide />}
      {scene === 2 && <Blossom />}
      {scene >= 2 && points.map((style, i) => (
        <span className="mote" style={style} key={i}><i /></span>
      ))}
    </div>
  );
}
