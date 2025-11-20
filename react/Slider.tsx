import s from "./Slider.module.css";
import React, { useEffect, useRef, useState } from "react";

interface Slider {
  handler?: () => void;
  label?: string;
}

function Slider({ handler = () => {}, label = "Slide" }: Slider) {
  const [expanded, setExpanded] = useState(false);
  const [touchStarted, setTouchStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [position, setPosition] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const mouseEnter = () => {
    if (!touchStarted && !completed) {
      setExpanded(true);
      if (collapseTimeoutRef.current) {
        clearTimeout(collapseTimeoutRef.current);
      }
    }
  };

  const mouseLeave = () => {
    if (!dragging && !touchStarted && !completed) {
      collapseTimeoutRef.current = setTimeout(() => {
        setExpanded(false);
        setPosition(0);
      }, 300);
    }
  };

  const positionUpdate = (
    clientX: number,
    rect: DOMRect,
    maxPosition: number
  ) => {
    if (!handleRef.current) return;

    let newPosition = clientX - rect.left - handleRef.current.offsetWidth / 2;
    newPosition = Math.max(0, Math.min(newPosition, maxPosition));
    setPosition(newPosition);
  };

  const mouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!expanded && !completed) return;
    if (!trackRef.current || !handleRef.current) return;

    setDragging(true);
    const rect = trackRef.current.getBoundingClientRect();
    const handleWidth = handleRef.current.offsetWidth;
    const maxPosition = rect.width - handleWidth - 4;
    positionUpdate(e.clientX, rect, maxPosition);
  };

  const touchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    setTouchStarted(true);
    setExpanded(true);
    setDragging(true);

    if (collapseTimeoutRef.current) {
      clearTimeout(collapseTimeoutRef.current);
    }

    const touch = e.touches[0];

    if (trackRef.current && handleRef.current) {
      const rect = trackRef.current.getBoundingClientRect();
      const handleWidth = handleRef.current.offsetWidth;
      const maxPosition = rect.width - handleWidth - 4;
      positionUpdate(touch.clientX, rect, maxPosition);
    }
  };

  const handleMove = (e: any) => {
    if (!dragging || completed) return;
    if (!trackRef.current || !handleRef.current) return;

    const clientX = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
    const rect = trackRef.current.getBoundingClientRect();
    const handleWidth = handleRef.current.offsetWidth;
    const maxPosition = rect.width - handleWidth - 4;
    positionUpdate(clientX, rect, maxPosition);
  };

  const handleEnd = () => {
    if (!dragging || completed) return;
    if (!trackRef.current || !handleRef.current) return;

    setDragging(false);
    setTouchStarted(false);

    const rect = trackRef.current.getBoundingClientRect();
    const handleWidth = handleRef.current.offsetWidth;
    const maxPosition = rect.width - handleWidth - 4;
    const threshold = maxPosition * 0.9;

    if (position >= threshold) {
      setPosition(maxPosition);
      setCompleted(true);

      if (handler) {
        handler();
      }
    } else {
      setPosition(0);
      setTimeout(() => {
        setExpanded(false);
      }, 300);
    }
  };

  const reset = () => {
    setExpanded(false);
    setCompleted(false);
    setTouchStarted(false);
    setPosition(0);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => handleMove(e);
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      handleMove(e);
    };

    if (dragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      document.addEventListener("touchend", handleEnd);
      document.addEventListener("mouseup", handleEnd);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleEnd);
      document.removeEventListener("mouseup", handleEnd);
    };
  }, [dragging, position]);

  useEffect(() => {
    return () => {
      if (collapseTimeoutRef.current) {
        clearTimeout(collapseTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (completed)
      setTimeout(() => {
        reset();
      }, 1000);

    return () => {};
  }, [completed]);

  return (
    <div className={s.sliderContainer}>
      <div
        className={`${s.slider} ${expanded ? s.expanded : ""} ${
          completed ? s.completed : ""
        }`}
        ref={sliderRef}
        onMouseEnter={mouseEnter}
        onMouseLeave={mouseLeave}
      >
        <div
          className={`${s.track} ${expanded ? s.trackExpanded : ""}`}
          ref={trackRef}
        >
          <div
            className={`${s.handle} ${dragging ? s.dragging : ""}`}
            style={{
              transform: expanded
                ? `translateX(${position}px)`
                : "translateX(-50%)",
              left: expanded ? "2px" : "50%",
              transition: dragging
                ? "none"
                : "all 0s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
            ref={handleRef}
            onMouseDown={mouseDown}
            onTouchStart={touchStart}
          >
            <div className={s.handleIcon}>{"SOS"}</div>
          </div>

          <span className={s.text}>{label}</span>
        </div>
      </div>
    </div>
  );
}

export default Slider;
