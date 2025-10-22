import React from 'react';

interface HomePageProps {
  onStart: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ onStart }) => {
  return (
    <div className="text-center flex flex-col items-center justify-center h-full">
      <div className="max-w-2xl">
        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
          Gerador de Holerite Digital
        </h2>
        <p className="mt-6 text-lg md:text-xl text-slate-400">
          Crie, personalize e baixe holerites profissionais em segundos. Tudo de forma segura e local, diretamente no seu navegador.
        </p>
        <button
          onClick={onStart}
          className="mt-10 px-8 py-4 bg-indigo-600 text-white font-bold text-lg rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 transition-all duration-300 transform hover:scale-105"
        >
          Gerar Holerite Agora
        </button>
      </div>
    </div>
  );
};

export default HomePage;
