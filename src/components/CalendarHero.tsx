"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MONTH_NAMES } from "@/lib/calendarUtils";

interface Props {
  year: number;
  month: number;
  direction: number;
  onColorExtracted?: (color: string) => void;
}

export default function CalendarHero({ year, month, direction, onColorExtracted }: Props) {
  const imgKey = `${year}-${month}`;
  const [loaded, setLoaded] = useState(false);
  const [currentKey, setCurrentKey] = useState(imgKey);
  const imgRef = useRef<HTMLImageElement>(null);

  // Reset loaded state whenever month/year changes
  useEffect(() => {
    setLoaded(false);
    setCurrentKey(imgKey);
  }, [imgKey]);

  // Load the corresponding static image
  const url = `/images/${month}.png`;

  const processImage = (imgTarget: HTMLImageElement) => {
    if (!imgTarget) return;
    setLoaded(true);
    
    // Extract dynamic color
    if (onColorExtracted) {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = imgTarget.naturalWidth || 100;
        canvas.height = imgTarget.naturalHeight || 100;
        if (canvas.width === 0 || canvas.height === 0) return; // Not actually loaded yet
        
        ctx.drawImage(imgTarget, 0, 0, canvas.width, canvas.height);
        try {
          const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let r = 0, g = 0, b = 0, count = 0;
          const step = 4 * 100; // sample every 100th pixel for performance
          for (let i = 0; i < data.length; i += step) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
            count++;
          }
          if (count > 0) {
            const hex = "#" + (
              (1 << 24) + 
              (Math.floor(r / count) << 16) + 
              (Math.floor(g / count) << 8) + 
              Math.floor(b / count)
            ).toString(16).slice(1);
            onColorExtracted(hex);
          }
        } catch (err) {
          console.warn("Could not extract image color.", err);
        }
      }
    }
  };

  useEffect(() => {
     // Failsafe for instantly cached images where onLoad doesn't fire naturally
     if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0 && !loaded) {
        processImage(imgRef.current);
     }
  }); // Runs after every render to catch fast loads

  return (
    <section 
      style={{ perspective: "1500px" }}
      className="cal-hero" 
      aria-label={`Hero image for ${MONTH_NAMES[month]} ${year}`}
    >
      {!loaded && <div className="cal-hero__loading" />}

      <AnimatePresence mode="wait" custom={direction}>
        <motion.img
          key={currentKey}
          ref={imgRef}
          src={url}
          alt={`${MONTH_NAMES[month]} scenery`}
          className="cal-hero__img"
          crossOrigin="anonymous" /* Added to ensure safety if serving statically */
          onLoad={(e) => processImage(e.currentTarget as HTMLImageElement)}
          onError={() => setLoaded(true)} /* fallback */
          custom={direction}
          initial={{ rotateY: direction * 90, opacity: 0, scale: 1 }}
          animate={{ rotateY: 0, opacity: loaded ? 1 : 0, scale: 1 }}
          exit={{ rotateY: direction * -90, opacity: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      </AnimatePresence>

      <div className="cal-hero__overlay" />

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={`text-${year}-${month}`}
          className="cal-hero__text"
          custom={direction}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: 0.1 }}
        >
          <div className="cal-hero__month-label">{MONTH_NAMES[month]}</div>
          <div className="cal-hero__year-label">{year}</div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
