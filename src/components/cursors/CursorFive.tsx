import * as React from "react";
import type { CursorFiveProps } from "../../types/props";
import { useCursor, baseCursorStyle, clamp, ease, hoverScale, place } from "../features/useCursor";

export const CursorFive = (props: CursorFiveProps) => {
  const {
    size: rawSize = 3,
    bgColor = "white",
    showImages = false,
    imageSize: rawImageSize = 30,
    imageFadeDuration: rawImageFadeDuration = 30,
    enableTextHoverEffect = false,
    imageFollowDelay: rawImageFollowDelay = 15,
    imageOffsetX: rawImageOffsetX = 0,
    imageOffsetY: rawImageOffsetY = 0,
    useMixBlendDifference = true,
    scaleOnHover = 0,
  } = props;

  const size = clamp(rawSize, 0, 100, 10);
  const imageSize = clamp(rawImageSize, 0, 100, 10);
  const imageFadeDuration = clamp(rawImageFadeDuration, 0, 100, 10);
  const imageFollowDelay = clamp(rawImageFollowDelay, 0, 50);
  const imageOffsetX = clamp(rawImageOffsetX, -10, 10, 10);
  const imageOffsetY = clamp(rawImageOffsetY, -10, 10, 10);
  const scale = hoverScale(scaleOnHover);

  const [hoveredImage, setHoveredImage] = React.useState<string | null>(null);
  const [imageVisible, setImageVisible] = React.useState(false);
  const [preloadedImages, setPreloadedImages] = React.useState<Set<string>>(new Set());
  const cursorRef = React.useRef<HTMLDivElement>(null);
  const imageRef = React.useRef<HTMLImageElement>(null);
  const imagePosition = React.useRef({ x: NaN, y: NaN }).current;
  const exitTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const debounceTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeImageElRef = React.useRef<HTMLElement | null>(null);

  const opacity = useCursor(props, 30, (f) => {
    place(cursorRef.current, f.x, f.y, f.hovering ? scale : 1);

    const img = imageRef.current;
    if (!img) {
      // start at the cursor next time instead of flying in from the old spot
      imagePosition.x = NaN;
      return;
    }

    const targetX = f.x + imageOffsetX;
    const targetY = f.y + imageOffsetY;
    if (Number.isNaN(imagePosition.x) || imageFollowDelay === 0) {
      imagePosition.x = targetX;
      imagePosition.y = targetY;
    } else {
      const k = ease(0.15, f.dt);
      imagePosition.x += (targetX - imagePosition.x) * k;
      imagePosition.y += (targetY - imagePosition.y) * k;
    }
    img.style.translate = `${imagePosition.x}px ${imagePosition.y}px`;
    return Math.abs(targetX - imagePosition.x) > 0.1 || Math.abs(targetY - imagePosition.y) > 0.1;
  });

  React.useEffect(() => {
    if (!showImages) return;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes image-popup {
        0% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.5);
        }
        100% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      }

      @keyframes image-exit {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.5);
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [showImages]);

 
  React.useEffect(() => {
    if (!showImages) return;

    const scanAndPreloadImages = () => {
      const elements = document.querySelectorAll('[data-cursor-image]');
      const imageUrls = Array.from(elements)
        .map(el => el.getAttribute('data-cursor-image'))
        .filter((url): url is string => Boolean(url));

      const uniqueUrls = [...new Set(imageUrls)];
      
      uniqueUrls.forEach(url => {
        if (!preloadedImages.has(url)) {
          const img = new Image();
          img.onload = () => {
            setPreloadedImages(prev => new Set(prev).add(url));
          };
          img.src = url;
        }
      });
    };

    scanAndPreloadImages();
    
  
    const interval = setInterval(scanAndPreloadImages, 2000);
    return () => clearInterval(interval);
  }, [showImages, preloadedImages]);


  React.useEffect(() => {
    if (!showImages || imageSize === 0) return;

    const handleMouseEnter = (target: HTMLElement) => {
      const imageUrl = target.getAttribute('data-cursor-image');
      if (imageUrl) {

        if (exitTimeoutRef.current) {
          clearTimeout(exitTimeoutRef.current);
          exitTimeoutRef.current = null;
        }
        if (debounceTimeoutRef.current) {
          clearTimeout(debounceTimeoutRef.current);
          debounceTimeoutRef.current = null;
        }


        if (!preloadedImages.has(imageUrl)) {
          const img = new Image();
          img.onload = () => {
            setPreloadedImages(prev => new Set(prev).add(imageUrl));

            setHoveredImage(imageUrl);
            setImageVisible(true);

            // Set z-index for text to appear above image if enabled
            if (enableTextHoverEffect) {
              target.style.position = 'relative';
              target.style.zIndex = '10000';
            }
          };
          img.src = imageUrl;
        } else {

          debounceTimeoutRef.current = setTimeout(() => {
            setHoveredImage(imageUrl);
            setImageVisible(true);

            // Set z-index for text to appear above image if enabled
            if (enableTextHoverEffect) {
              target.style.position = 'relative';
              target.style.zIndex = '10000';
            }
            debounceTimeoutRef.current = null;
          }, 50);
        }
      }
    };

    const handleMouseLeave = (target: HTMLElement) => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }

      debounceTimeoutRef.current = setTimeout(() => {
        setImageVisible(false);

        // Reset z-index when leaving
        if (enableTextHoverEffect) {
          target.style.position = '';
          target.style.zIndex = '';
        }

        if (exitTimeoutRef.current) {
          clearTimeout(exitTimeoutRef.current);
        }

        exitTimeoutRef.current = setTimeout(() => {
          setHoveredImage(null);
          exitTimeoutRef.current = null;
        }, imageFadeDuration);

        debounceTimeoutRef.current = null;
      }, 50);
    };

    // listen on document so elements added later (other pages, lazy content) still work
    // ref so it survives the effect re-running after an image preloads
    const handleOver = (e: MouseEvent) => {
      // closest so child elements dont hide the image
      const el = (e.target as Element | null)?.closest?.('[data-cursor-image]') as HTMLElement | null;
      const active = activeImageElRef.current;
      if (!el || el === active) return;
      if (active) handleMouseLeave(active);
      activeImageElRef.current = el;
      handleMouseEnter(el);
    };

    const handleOut = (e: MouseEvent) => {
      const active = activeImageElRef.current;
      if (!active) return;
      const related = e.relatedTarget as Node | null;
      if (related && active.contains(related)) return;
      activeImageElRef.current = null;
      handleMouseLeave(active);
    };

    document.addEventListener('mouseover', handleOver);
    document.addEventListener('mouseout', handleOut);

    return () => {
      document.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseout', handleOut);


      if (exitTimeoutRef.current) {
        clearTimeout(exitTimeoutRef.current);
        exitTimeoutRef.current = null;
      }
    };
  }, [showImages, preloadedImages, imageSize, imageFadeDuration]);

  return (
    <>
      <div
        ref={cursorRef}
        className="cursor"
        style={{
          ...baseCursorStyle,
          width: `${size}px`,
          height: `${size}px`,
          border: `2px solid ${bgColor}`,
          backgroundColor: "transparent",
          mixBlendMode: useMixBlendDifference ? "difference" : "normal",
          opacity,
        }}
      />
      {showImages && hoveredImage && (
        <img
          key={hoveredImage}
          ref={imageRef}
          src={hoveredImage}
          alt=""
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            translate: "-9999px -9999px",
            width: `${imageSize}px`,
            height: 'auto',
            maxHeight: `${imageSize}px`,
            objectFit: 'cover',
            borderRadius: '8px',
            pointerEvents: 'none',
            zIndex: enableTextHoverEffect ? 1000 : 10000,
            opacity,
            transform: 'translate(-50%, -50%)',
            transition: 'opacity 0.3s ease',
            animation: imageVisible
              ? `image-popup ${imageFadeDuration}ms ease forwards`
              : `image-exit ${imageFadeDuration}ms ease forwards`,
          }}
        />
      )}
    </>
  );
};
