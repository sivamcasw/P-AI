import { useEffect, useRef } from "react";

export default function NodeGraph({ nodeCount = 20, speed = 0.15, linkDist = 140, lineAlpha = 0.18 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = 0;
    let h = 0;
    let nodes = [];
    let frameId = null;

    function colors() {
      const cs = getComputedStyle(document.documentElement);
      return {
        amber: cs.getPropertyValue("--amber").trim() || "#f0923a",
        teal: cs.getPropertyValue("--teal").trim() || "#2bbfa0",
        line: `rgba(170,180,220,${lineAlpha})`,
      };
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeNodes() {
      nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        r: 2 + Math.random() * 2.2,
        c: Math.random() > 0.65 ? "amber" : "teal",
      }));
    }

    function step() {
      const c = colors();
      ctx.clearRect(0, 0, w, h);

      if (!reduceMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDist) {
            ctx.strokeStyle = c.line;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 1 - dist / linkDist;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = c[n.c];
        ctx.fill();
      }

      if (!reduceMotion) frameId = requestAnimationFrame(step);
    }

    function handleResize() {
      resize();
      makeNodes();
      if (reduceMotion) step();
    }

    resize();
    makeNodes();
    step();
    window.addEventListener("resize", handleResize);

    // The animation re-reads colors every frame; a still frame needs a redraw on theme change.
    const themeObserver = new MutationObserver(() => {
      if (reduceMotion) step();
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    return () => {
      themeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [nodeCount, speed, linkDist, lineAlpha]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
