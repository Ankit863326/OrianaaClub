import React, { useEffect, useRef, useState } from "react";
import orianaCursorImg from "../assets/oriana-cursor.png";
import "./LuxuryCursor.css";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const CLICKABLE_SELECTOR =
  'a, button, [role="button"], input[type="submit"], input[type="button"], select, .home-nav__brand, [data-cursor="pointer"], [data-cursor-text]';

function isFinePointerDevice() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(FINE_POINTER_QUERY).matches
    : false;
}

function getCursorStateForTarget(target) {
  if (!(target instanceof Element)) return "default";

  const isTextInput =
    target.tagName === "TEXTAREA" ||
    (target.tagName === "INPUT" &&
      !["button", "submit", "checkbox", "radio", "range", "color", "file"].includes(target.type)) ||
    target.isContentEditable;

  if (isTextInput) return "text";
  if (target.closest(CLICKABLE_SELECTOR)) return "hover";
  return "default";
}

/**
 * Orianaa Club Custom Emblem Cursor
 * Renders the exact Orianaa lotus PNG emblem at zero latency for fine-pointer devices.
 */
export default function LuxuryCursor() {
  const [enabled, setEnabled] = useState(isFinePointerDevice);
  const [cursorState, setCursorState] = useState("default"); // 'default' | 'hover' | 'text' | 'clicking'
  const [isVisible, setIsVisible] = useState(false);

  const coreRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;

    const mediaQuery = window.matchMedia(FINE_POINTER_QUERY);
    const onPointerChange = (e) => {
      setEnabled(e.matches);
      if (!e.matches) setIsVisible(false);
    };

    mediaQuery.addEventListener?.("change", onPointerChange);
    return () => {
      mediaQuery.removeEventListener?.("change", onPointerChange);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const updatePosition = (x, y) => {
      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    const onMouseMove = (e) => {
      updatePosition(e.clientX, e.clientY);
      setIsVisible((prev) => (prev ? prev : true));
      setCursorState(getCursorStateForTarget(e.target));
    };

    const onMouseDown = (e) => {
      updatePosition(e.clientX, e.clientY);
      setCursorState((prev) => (prev === "text" ? "text" : "clicking"));
    };

    const onMouseUp = (e) => {
      setCursorState(getCursorStateForTarget(e.target));
    };

    const onMouseLeave = () => {
      setIsVisible(false);
    };

    const onMouseEnter = () => {
      setIsVisible(true);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  const coreClasses = [
    "orianaa-cursor-core",
    cursorState === "hover" ? "is-hovering" : "",
    cursorState === "text" ? "is-text" : "",
    cursorState === "clicking" ? "is-clicking" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className="orianaa-cursor-root"
      style={{ opacity: isVisible ? 1 : 0, transition: "opacity 0.2s ease" }}
      aria-hidden="true"
    >
      <div ref={coreRef} className={coreClasses}>
        <img
          src={orianaCursorImg}
          alt=""
          className="orianaa-cursor-image"
          draggable={false}
        />
        <div className="orianaa-cursor-ibeam" />
      </div>
    </div>
  );
}
