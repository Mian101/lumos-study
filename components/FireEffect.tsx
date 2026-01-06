import React from 'react';

const FireEffect: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 mix-blend-overlay">
       {/* Radial gradient imitating a warm hearth glow from bottom-center */}
      <div className="absolute bottom-0 left-1/4 right-1/4 h-1/2 bg-gradient-radial from-orange-500/30 to-transparent animate-flicker blur-3xl opacity-60" />
      <div className="absolute bottom-10 left-1/3 right-1/3 h-1/3 bg-orange-400/20 animate-pulse blur-2xl" />
    </div>
  );
};

export default FireEffect;
