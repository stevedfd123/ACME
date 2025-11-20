import React, { useEffect, useRef, useState } from 'react';

const Header: React.FC = () => {
  const matrixRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const [isExploded, setIsExploded] = useState(false);

  useEffect(() => {
    // --- Ticker Animation Timer ---
    const timer = setInterval(() => {
      setIsExploded(prev => !prev);
    }, 4000);

    // --- Matrix Rain Animation ---
    const matrixContainer = matrixRef.current;
    if (!matrixContainer) return () => clearInterval(timer);
    
    const letters = ['A', 'C', 'M', 'E', 'X', 'M', 'L'];
    let matrixInterval: ReturnType<typeof setInterval>;

    const createDrop = () => {
      if (!matrixContainer) return;
      const drop = document.createElement('div');
      // Inline styles for the drop
      drop.style.position = 'absolute';
      drop.style.color = '#00d9ff';
      drop.style.fontFamily = "'Courier New', monospace";
      drop.style.fontSize = `${Math.random() * 10 + 14}px`;
      drop.style.fontWeight = '700';
      drop.style.opacity = '0.95';
      drop.style.left = Math.random() * 100 + '%';
      drop.style.textShadow = '0 0 8px #00ffff';
      drop.style.pointerEvents = 'none';
      drop.style.top = '-50px';
      
      // Animation logic using Web Animations API for better performance cleanup than CSS injection
      const animation = drop.animate([
        { transform: 'translateY(-10vh)', opacity: 1 },
        { transform: 'translateY(110vh)', opacity: 0 }
      ], {
        duration: Math.random() * 2000 + 1500,
        easing: 'linear'
      });

      let i = Math.floor(Math.random() * letters.length);
      drop.textContent = letters[i];

      // Morph letters
      const morph = setInterval(() => {
        i = (i + 1) % letters.length;
        drop.textContent = letters[i];
      }, 250);

      matrixContainer.appendChild(drop);

      animation.onfinish = () => {
        clearInterval(morph);
        drop.remove();
      };
    };

    // Initial drops
    for (let i = 0; i < 30; i++) {
      setTimeout(createDrop, i * 100);
    }
    matrixInterval = setInterval(createDrop, 150);

    // --- Cube Particles Animation ---
    const cubeContainer = cubeRef.current;
    let cubeInterval: ReturnType<typeof setInterval>;

    const spawnCube = () => {
      if (!cubeContainer) return;
      const cube = document.createElement('div');
      const size = 12;
      
      cube.style.position = 'absolute';
      cube.style.width = `${size}px`;
      cube.style.height = `${size}px`;
      
      const colors = ['#00d9ff', '#00ffff', '#0099ff', '#ffffff'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      cube.style.background = color;
      cube.style.boxShadow = `0 0 15px ${color}, 0 0 30px ${color}`;
      cube.style.opacity = '0';
      
      const startX = Math.random() * window.innerWidth;
      const startY = Math.random() * window.innerHeight;
      const endX = (Math.random() - 0.5) * 500;
      const endY = (Math.random() - 0.5) * 500;

      cube.style.left = `${startX}px`;
      cube.style.top = `${startY}px`;

      const animation = cube.animate([
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.1 },
        { opacity: 0.9, offset: 0.9 },
        { transform: `translate(${endX}px, ${endY}px) rotate(720deg) scale(0)`, opacity: 0, offset: 1 }
      ], {
        duration: Math.random() * 2500 + 1500,
        easing: 'linear'
      });

      cubeContainer.appendChild(cube);

      animation.onfinish = () => {
        cube.remove();
      };
    };

    cubeInterval = setInterval(spawnCube, 180);

    return () => {
      clearInterval(matrixInterval);
      clearInterval(cubeInterval);
      clearInterval(timer);
      if (matrixContainer) matrixContainer.innerHTML = '';
      if (cubeContainer) cubeContainer.innerHTML = '';
    };
  }, []);

  return (
    <>
      {/* Background Animations Layer */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-slate-900/90">
        <div ref={matrixRef} className="absolute inset-0 w-full h-full" />
        <div ref={cubeRef} className="absolute inset-0 w-full h-full" />
        
        {/* Double Helix Gradients */}
        <div className="absolute top-0 left-[5%] w-1 h-full bg-gradient-to-b from-transparent via-[#0099ff] to-transparent opacity-30 blur-sm" />
        <div className="absolute top-0 right-[5%] w-1 h-full bg-gradient-to-b from-transparent via-[#0099ff] to-transparent opacity-30 blur-sm" />
      </div>

      {/* Header Content */}
      <header className="relative z-50 pt-8 pb-6">
        <div className="flex flex-col items-center justify-center">
            {/* Logo Container */}
            <div className="relative w-24 h-24 mb-4">
                {/* Pulse Ring */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[108px] h-[108px] rounded-full border-2 border-white opacity-0 animate-[pulse_3s_ease-out_infinite] shadow-[0_0_10px_white]" />
                
                {/* Embed Circle */}
                <div className="w-full h-full rounded-full border-2 border-white bg-[radial-gradient(circle_at_center,rgba(0,153,255,0.06),rgba(0,0,0,0.6))] shadow-[0_0_15px_white,inset_0_0_15px_rgba(255,255,255,0.06)] backdrop-blur-[0.5px] relative overflow-hidden flex items-center justify-center">
                    
                    {/* Logo SVG */}
                    <svg className="w-full h-full p-2" viewBox="0 0 120 120">
                        <defs>
                            <linearGradient id="gradA1" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#0099ff" />
                                <stop offset="100%" stopColor="#ffffff" />
                            </linearGradient>
                        </defs>
                        <circle cx="60" cy="60" r="46" fill="none" stroke="url(#gradA1)" strokeWidth="3"/>
                        <text x="60" y="73" textAnchor="middle" fill="url(#gradA1)" fontFamily="Orbitron" fontSize="34" fontWeight="700">A</text>
                        <polygon points="60,26 78,44 42,44" fill="url(#gradA1)" opacity="0.85" />
                        <rect x="47" y="78" width="26" height="12" fill="url(#gradA1)" opacity="0.6" rx="2" />
                    </svg>
                </div>
            </div>

            {/* Company Text - Animated Exploding Ticker */}
            <div className="text-center z-10 h-16 flex flex-col justify-center items-center relative w-full max-w-4xl overflow-hidden">
                <div className={`flex items-baseline justify-center transition-all duration-[1500ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isExploded ? 'gap-1 scale-100' : 'gap-12 scale-110'}`}>
                    <div className="flex items-baseline">
                        <span className="text-3xl font-bold text-[#00d9ff] font-orbitron shadow-blue-glow drop-shadow-md">A</span>
                        <span className={`overflow-hidden whitespace-nowrap transition-all duration-1000 ease-out text-[#00d9ff] font-orbitron font-medium text-xl tracking-widest ${isExploded ? 'max-w-[200px] opacity-100 ml-0.5 translate-x-0' : 'max-w-0 opacity-0 -translate-x-4'}`}>peiro</span>
                    </div>
                    <div className="flex items-baseline">
                        <span className="text-3xl font-bold text-[#00d9ff] font-orbitron shadow-blue-glow drop-shadow-md">C</span>
                        <span className={`overflow-hidden whitespace-nowrap transition-all duration-1000 ease-out text-[#00d9ff] font-orbitron font-medium text-xl tracking-widest ${isExploded ? 'max-w-[200px] opacity-100 ml-0.5 translate-x-0' : 'max-w-0 opacity-0 -translate-x-4'}`}>itation</span>
                    </div>
                    <div className="flex items-baseline">
                        <span className="text-3xl font-bold text-[#00d9ff] font-orbitron shadow-blue-glow drop-shadow-md">M</span>
                        <span className={`overflow-hidden whitespace-nowrap transition-all duration-1000 ease-out text-[#00d9ff] font-orbitron font-medium text-xl tracking-widest ${isExploded ? 'max-w-[200px] opacity-100 ml-0.5 translate-x-0' : 'max-w-0 opacity-0 -translate-x-4'}`}>agical</span>
                    </div>
                    <div className="flex items-baseline">
                        <span className="text-3xl font-bold text-[#00d9ff] font-orbitron shadow-blue-glow drop-shadow-md">E</span>
                        <span className={`overflow-hidden whitespace-nowrap transition-all duration-1000 ease-out text-[#00d9ff] font-orbitron font-medium text-xl tracking-widest ${isExploded ? 'max-w-[200px] opacity-100 ml-0.5 translate-x-0' : 'max-w-0 opacity-0 -translate-x-4'}`}>xtractor</span>
                    </div>
                </div>
                
                <p className={`text-[#00d9ff]/80 text-xs tracking-[4px] mt-2 font-orbitron uppercase transition-all duration-700 ${isExploded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
                    Endless Opportunity
                </p>
            </div>

            {/* Header Line */}
             <div className="w-64 h-[2px] bg-gradient-to-r from-transparent via-[#00d9ff] to-transparent mt-4 shadow-[0_0_10px_#00d9ff]" />
        </div>
        
        <style>{`
            .font-orbitron { font-family: 'Orbitron', sans-serif; }
            .shadow-blue-glow { text-shadow: 0 0 10px #00d9ff, 0 0 20px #00d9ff; }
        `}</style>
      </header>
    </>
  );
};

export default Header;