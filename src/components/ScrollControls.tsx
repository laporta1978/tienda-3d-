import React, { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

export const ScrollControls: React.FC = () => {
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setAtTop(scrollTop <= 40);
      setAtBottom(maxScroll - scrollTop <= 40);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateScrollState)
        : null;
    if (resizeObserver) {
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div
      id="floating-scroll-controls"
      className="fixed bottom-6 right-4 sm:right-6 z-40 flex flex-col gap-2"
    >
      <button
        id="scroll-to-top-btn"
        type="button"
        onClick={scrollToTop}
        disabled={atTop}
        aria-label="Ir arriba"
        title="Ir arriba"
        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#E5E3D8] shadow-lg flex items-center justify-center transition-all duration-200 ${
          atTop
            ? 'opacity-40 text-neutral-400 cursor-default'
            : 'text-[#111111] hover:bg-[#FF6B2B] hover:border-[#FF6B2B] hover:text-white hover:scale-105 active:scale-95 cursor-pointer'
        }`}
      >
        <ChevronUp className="w-5 h-5 stroke-[2.5]" />
      </button>

      <button
        id="scroll-to-bottom-btn"
        type="button"
        onClick={scrollToBottom}
        disabled={atBottom}
        aria-label="Ir abajo"
        title="Ir abajo"
        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#E5E3D8] shadow-lg flex items-center justify-center transition-all duration-200 ${
          atBottom
            ? 'opacity-40 text-neutral-400 cursor-default'
            : 'text-[#111111] hover:bg-[#FF6B2B] hover:border-[#FF6B2B] hover:text-white hover:scale-105 active:scale-95 cursor-pointer'
        }`}
      >
        <ChevronDown className="w-5 h-5 stroke-[2.5]" />
      </button>
    </div>
  );
};
