import React, { useEffect, useRef } from 'react';
import { resolveAssetUrl } from '../../utils/assetUrl';

interface ProtectedCoverImageProps {
  src: string;
  alt?: string;
  className?: string;
}

const ProtectedCoverImage: React.FC<ProtectedCoverImageProps> = ({
  src,
  alt = '',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resolvedSrc = resolveAssetUrl(src);
    if (!resolvedSrc) return;

    const img = new Image();

    const draw = () => {
      if (!isMounted || !canvas) return;
      const parent = canvas.parentElement;
      if (!parent || !img.width || !img.height) return;

      // Match canvas internal resolution to its displayed size
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width || 400;
      canvas.height = rect.height || 400;

      // Replicate CSS 'bg-cover bg-center' math
      const scale = Math.max(
        canvas.width / img.width,
        canvas.height / img.height
      );
      const x = (canvas.width / 2) - (img.width / 2) * scale;
      const y = (canvas.height / 2) - (img.height / 2) * scale;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
    };

    img.onload = draw;
    img.src = resolvedSrc;
    if (img.complete && img.naturalWidth !== 0) {
      draw();
    }

    window.addEventListener('resize', draw);
    return () => {
      isMounted = false;
      window.removeEventListener('resize', draw);
    };
  }, [src]);

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={`absolute inset-0 overflow-hidden select-none ${className}`}
      style={{ WebkitTouchCallout: 'none' }}
    >
      {/* Canvas with Tailwind transition & hover zoom */}
      <canvas
        ref={canvasRef}
        aria-label={alt}
        role="img"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 pointer-events-none"
      />

      {/* Transparent shield over the canvas */}
      <div className="absolute inset-0 z-10 bg-transparent" />
    </div>
  );
};

export default ProtectedCoverImage;
