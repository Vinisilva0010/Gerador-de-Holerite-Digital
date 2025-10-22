import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import PayslipForm from './components/PayslipForm';

const App: React.FC = () => {
  const [isFormVisible, setIsFormVisible] = useState(false);

  const handleStart = () => {
    setIsFormVisible(true);
  };

  const handleBackToHome = () => {
    setIsFormVisible(false);
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col font-sans">
      <Header onLogoClick={handleBackToHome} />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        {!isFormVisible ? (
          <HomePage onStart={handleStart} />
        ) : (
          <PayslipForm />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default App;
