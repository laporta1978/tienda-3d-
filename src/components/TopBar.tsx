import React from 'react';
import { Truck, MessageCircle, Zap } from 'lucide-react';

export const TopBar: React.FC = () => {
  return (
    <div className="bg-[#111111] text-[#E4E4E7] border-b border-white/10 text-xs py-2 px-4 select-none relative z-50 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left item (desktop) */}
        <div className="hidden md:flex items-center gap-6 text-neutral-400 font-medium">
          <span className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Truck className="w-3.5 h-3.5 text-[#FF6B2B]" />
            Envíos solamente en CABA
          </span>
          <span className="inline-block w-1 h-1 rounded-full bg-neutral-700"></span>
          <span className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Zap className="w-3.5 h-3.5 text-[#FF6B2B]" />
            Productos impresos en 3D
          </span>
          <span className="inline-block w-1 h-1 rounded-full bg-neutral-700"></span>
          <span className="flex items-center gap-1.5 hover:text-white transition-colors">
            <MessageCircle className="w-3.5 h-3.5 text-[#FF6B2B]" />
            Atención personalizada
          </span>
        </div>

      </div>
    </div>
  );
};
