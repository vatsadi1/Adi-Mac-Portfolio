import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import React, { useRef } from "react";

// ✅ REQUIRED (many people forget this)
gsap.registerPlugin(useGSAP);

const FONT_WEIGHTS = {
  subtitle: { min: 100, max: 400 },
  title: { min: 400, max: 900 },
};

const renderText = (text, className, baseWeight = 400) => {
  return [...text].map((char, i) => (
    <span
      key={i}
      className={className}
      style={{
        fontFamily: "Georama, Inter, sans-serif", // force font (no Tailwind dependency)
        fontWeight: baseWeight,
        display: "inline-block",
        willChange: "font-weight",
      }}
    >
      {char === " " ? "\u00A0" : char}
    </span>
  ));
};

 const setupTextHover = (container, type) => {
  if (!container) return;

  const letters = container.querySelectorAll("span");
  if (!letters.length) return;

  const { min, max } = FONT_WEIGHTS[type];
  const base = min; // default weight

  let letterData = [];
  let setters = [];

  const calculatePositions = () => {
    letterData = [];

    letters.forEach((letter) => {
      const rect = letter.getBoundingClientRect();
      letterData.push({
        el: letter,
        center: rect.left + rect.width / 2,
      });
    });

    setters = letterData.map(({ el }) =>
      gsap.quickTo(el, "fontWeight", {
        duration: 0.25,
        ease: "power2.out",
      })
    );
  };

  calculatePositions();

  const handleMouseMove = (e) => {
    const x = e.clientX;

    letterData.forEach(({ center }, i) => {
      const distance = Math.abs(x - center);
      const intensity = Math.exp(-(distance ** 2) / 2000);
      const weight = min + (max - min) * intensity;

      setters[i](Math.round(weight));
    });
  };

  const handleMouseLeave = () => {
    letterData.forEach((_, i) => {
      setters[i](base); // reset
    });
  };

  container.addEventListener("mousemove", handleMouseMove);
  container.addEventListener("mouseenter", calculatePositions);
  container.addEventListener("mouseleave", handleMouseLeave);
  window.addEventListener("resize", calculatePositions);

  return () => {
    container.removeEventListener("mousemove", handleMouseMove);
    container.removeEventListener("mouseenter", calculatePositions);
    container.removeEventListener("mouseleave", handleMouseLeave);
    window.removeEventListener("resize", calculatePositions);
  };
};

function Welcome() {
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);

  useGSAP(() => {
    const cleanupTitle = setupTextHover(titleRef.current, "title");
    const cleanupSubtitle = setupTextHover(subtitleRef.current, "subtitle");

    return () => {
      cleanupTitle?.();
      cleanupSubtitle?.();
    };
  });

  return (
    <section id="welcome" style={{ padding: "40px" }}>
      <p ref={subtitleRef}>
        {renderText("Hey, I’m Aditya! Welcome to my", "text-3xl font-Georama", 100)}
      </p>

      <h1 ref={titleRef} className="mt-7">
        {renderText("Portfolio", "text-9xl font-Georama", 400)}
      </h1>
    </section>
  );
}

export default Welcome;