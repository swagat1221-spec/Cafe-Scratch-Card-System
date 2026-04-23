import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface ScratchCardProps {
  onScratchComplete: () => void;
  offerTitle: string;
  offerDescription: string;
  className?: string;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({
  onScratchComplete,
  offerTitle,
  offerDescription,
  className
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratched, setIsScratched] = useState(false);
  const [scratchPercentage, setScratchPercentage] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Fill with cover pattern
    ctx.fillStyle = '#D4D2CD'; // Stone-300 like color for the scratch layer
    ctx.fillRect(0, 0, width, height);

    // Decorative dots pattern instead of lines
    ctx.fillStyle = '#A8A29E'; // Stone-400
    for (let x = 10; x < width; x += 20) {
      for (let y = 10; y < height; y += 20) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    ctx.fillStyle = '#44403C'; // Stone-800
    ctx.font = 'bold 18px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH TO REVEAL', width / 2, height / 2);

    let isDrawing = false;

    const getMousePos = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (width / rect.width),
        y: (clientY - rect.top) * (height / rect.height)
      };
    };

    const scratch = (x: number, y: number) => {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
      
      checkScratched();
    };

    const checkScratched = () => {
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      let transparentPixels = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] === 0) transparentPixels++;
      }
      const percentage = (transparentPixels / (width * height)) * 100;
      setScratchPercentage(percentage);
      if (percentage > 50 && !isScratched) {
        setIsScratched(true);
        onScratchComplete();
      }
    };

    const handleStart = (e: MouseEvent | TouchEvent) => {
      isDrawing = true;
      const pos = getMousePos(e);
      scratch(pos.x, pos.y);
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      e.preventDefault();
      const pos = getMousePos(e);
      scratch(pos.x, pos.y);
    };

    const handleEnd = () => {
      isDrawing = false;
    };

    canvas.addEventListener('mousedown', handleStart);
    canvas.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    canvas.addEventListener('touchstart', handleStart);
    canvas.addEventListener('touchmove', handleMove);
    canvas.addEventListener('touchend', handleEnd);

    return () => {
      canvas.removeEventListener('mousedown', handleStart);
      canvas.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      canvas.removeEventListener('touchstart', handleStart);
      canvas.removeEventListener('touchmove', handleMove);
      canvas.removeEventListener('touchend', handleEnd);
    };
  }, [isScratched, onScratchComplete]);

  return (
    <div className={cn("relative w-full max-w-sm aspect-video rounded-xl overflow-hidden shadow-2xl bg-white border-4 border-[#897F73]", className)}>
      {/* Target Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="space-y-2"
        >
          <h3 className="text-3xl font-serif font-bold text-[#A89984]">{offerTitle}</h3>
          <p className="text-[#928374] italic uppercase tracking-widest text-sm">{offerDescription}</p>
        </motion.div>
      </div>

      {/* Scratched Overlay */}
      <canvas
        ref={canvasRef}
        width={400}
        height={225}
        className={cn(
          "absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-500",
          isScratched ? "opacity-0 pointer-events-none" : "opacity-100"
        )}
      />
      
      {/* Confetti or feedback? */}
      <AnimatePresence>
        {isScratched && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 pointer-events-none bg-gradient-to-br from-yellow-400/20 to-orange-500/20"
          />
        )}
      </AnimatePresence>
    </div>
  );
};
