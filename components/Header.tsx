import React from 'react';

interface HeaderProps {
    onLogoClick: () => void;
}

const ZanvexisLogo: React.FC<{className?: string}> = ({ className }) => (
    <svg width="100" height="28" viewBox="0 0 100 28" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12.4414 27.5L0.441406 0.5H9.19141L16.4414 16.55L23.6914 0.5H32.4414L20.4414 27.5H12.4414Z" fill="url(#paint0_linear_101_2)"/>
        <text x="38" y="22" fontFamily="system-ui, sans-serif" fontSize="22" fontWeight="bold" fill="white">Zanvexis</text>
        <defs>
            <linearGradient id="paint0_linear_101_2" x1="16.4414" y1="0.5" x2="16.4414" y2="27.5" gradientUnits="userSpaceOnUse">
                <stop stopColor="#4F46E5"/>
                <stop offset="1" stopColor="#A78BFA"/>
            </linearGradient>
        </defs>
    </svg>
);


const Header: React.FC<HeaderProps> = ({ onLogoClick }) => {
  return (
    <header className="bg-slate-900/60 backdrop-blur-md sticky top-0 z-50 border-b border-slate-800">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <button onClick={onLogoClick} className="flex items-center gap-3 cursor-pointer">
           <ZanvexisLogo />
        </button>
        <h1 className="text-sm md:text-lg font-semibold text-slate-300 hidden sm:block">
          Gerador de Holerite Digital
        </h1>
      </div>
    </header>
  );
};

export default Header;
