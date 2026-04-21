import { useState, useEffect } from 'react';
import { Menu, Search, Facebook, Twitter, Instagram, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import ThreeScene from './ThreeScene';



import { CARS_DATA } from './carsData';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);
  
  const activeCar = CARS_DATA[activeIndex] || CARS_DATA[0];

  return (
    <div className="h-screen w-full relative text-black select-none selection:bg-red-900 selection:text-white bg-white overflow-hidden">
      <div className="absolute inset-0 w-full h-full flex flex-col items-center">
        {/* Three.js background */}
        <ThreeScene activeIndex={activeIndex} />

        <div className="max-w-[1920px] w-full h-full relative flex flex-col pointer-events-none" style={{ zIndex: 10 }}>

        {/* ── Navigation ─────────────────────────────────────────────────────── */}
        <header className="w-full px-6 md:px-12 py-6 md:py-8 flex items-center justify-between z-20 pointer-events-auto">
          <div className="flex items-center gap-6 md:gap-10">
            <div className="font-condensed font-bold uppercase leading-[0.85] text-[14px] md:text-[16px] tracking-widest text-black">
              <div>hyper</div>
              <div>garage</div>
            </div>
            <button className="text-[#666666] hover:text-black transition-colors duration-300">
              <Menu size={24} strokeWidth={1} />
            </button>
          </div>

          {/* Center nav links */}
          <nav className="hidden md:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
            {['Inventory', 'Sell', 'Auction', 'Journal'].map(item => (
              <a key={item} href="#"
                className="text-[11px] font-medium tracking-[0.18em] text-[#666] hover:text-black transition-colors duration-300 uppercase">
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-6 md:gap-10">
            <button className="flex items-center gap-2 text-[12px] font-medium tracking-[0.15em] text-[#666666] hover:text-black transition-colors duration-300 uppercase">
              ENG <span className="text-[8px] transform -translate-y-[1px]">▼</span>
            </button>
            <button className="text-[#666666] hover:text-black transition-colors duration-300">
              <Search size={20} strokeWidth={1} />
            </button>
          </div>
        </header>

        {/* ── Hero ───────────────────────────────────────────────────────────── */}
        <main className="flex-1 w-full relative z-10 px-6 md:px-12 flex flex-col pointer-events-none">

          {/* Left Navigation Arrows */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-20 pointer-events-auto pl-6 md:pl-12">
            <button 
              onClick={() => setActiveIndex(Math.max(0, activeIndex - 1))}
              className={`w-10 h-10 border border-black/20 hover:border-black hover:bg-black hover:text-white transition-all duration-300 rounded-full flex items-center justify-center ${activeIndex === 0 ? 'opacity-30 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
            >
              <ChevronUp size={16} strokeWidth={2} />
            </button>
            <button 
              onClick={() => setActiveIndex(Math.min(CARS_DATA.length - 1, activeIndex + 1))}
              className={`w-10 h-10 border border-black/20 hover:border-black hover:bg-black hover:text-white transition-all duration-300 rounded-full flex items-center justify-center ${activeIndex === CARS_DATA.length - 1 ? 'opacity-30 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
            >
              <ChevronDown size={16} strokeWidth={2} />
            </button>
          </div>

          {/* Top row: title + price */}
          <div className="flex flex-col md:flex-row justify-between items-start w-full gap-4 md:gap-8 pt-2 md:pt-6 pointer-events-auto ml-12 md:ml-16 w-[calc(100%-3rem)] md:w-[calc(100%-4rem)]">

            {/* Title */}
            <div
              className="relative pt-4 transition-all duration-700 ease-out"
              style={{ opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(20px)' }}>
              <p className="text-[10px] tracking-[0.25em] text-[#555] uppercase mb-3 font-medium">Featured Listing</p>
              <h1 className="flex items-start flex-wrap transition-opacity duration-300" key={activeCar.model}>
                <span className="font-serif font-bold italic text-4xl md:text-[52px] lg:text-[64px] tracking-tight leading-none pr-3 md:pr-4">
                  {activeCar.make}
                </span>
                <span className="font-serif font-light text-4xl md:text-[52px] lg:text-[64px] tracking-tight leading-none relative">
                  {activeCar.model}
                  <span className="absolute -top-5 -right-10 md:-top-3 md:-right-12 text-[#888888] font-sans font-light text-[12px] md:text-[15px] tracking-wider pointer-events-none">
                    {activeCar.year}
                  </span>
                </span>
              </h1>
            </div>

            {/* Price + CTA */}
            <div
              className="flex flex-col items-start md:items-end md:text-right transition-all duration-700 ease-out delay-100 cursor-pointer">
              <div className="flex items-start gap-1 mb-1">
                <span className="text-[16px] text-[#888888] font-light mt-1 md:mt-2">$</span>
                <span className="text-[36px] md:text-[44px] font-sans font-medium tracking-tight leading-none key-price transition-opacity duration-300" key={activeCar.price}>{activeCar.price}</span>
              </div>
              <p className="text-[#888888] text-[11px] mb-6 tracking-[0.05em] uppercase font-medium mt-1">
                Inclusive of applicable buyer's fee.
              </p>
              <button className="group border border-black bg-transparent hover:bg-black hover:text-white transition-colors duration-300 text-black px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] cursor-pointer block w-max">
                Contact Seller
              </button>
            </div>
          </div>

          {/* ── Hero Window for 3D Car ───────────────────────────────────────── */}
          <div
            className="flex-1 relative w-full transition-all duration-1000 ease-out delay-200 flex items-center justify-center pointer-events-none"
            style={{ opacity: loaded ? 1 : 0, transform: loaded ? 'translateY(0)' : 'translateY(30px)' }}>

            {/* Social icons */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex-col gap-6 text-[#666666] hidden xl:flex pointer-events-auto">
              <a href="#" className="hover:text-black hover:-translate-x-1 transition-all duration-300"><Facebook size={18} strokeWidth={1} /></a>
              <a href="#" className="hover:text-black hover:-translate-x-1 transition-all duration-300"><Twitter size={18} strokeWidth={1} /></a>
              <a href="#" className="hover:text-black hover:-translate-x-1 transition-all duration-300"><Instagram size={18} strokeWidth={1} /></a>
            </div>
          </div>



          {/* ── Bottom row ─────────────────────────────────────────────────── */}
          <div className="flex flex-col xl:flex-row justify-between items-end w-full gap-6 md:gap-8 pb-6 md:pb-8 pointer-events-auto">
            <div className="flex flex-col gap-4 md:gap-5">
              <h2 className="text-[#888888] font-sans font-light text-xl md:text-2xl leading-[1.3] tracking-wide transition-opacity duration-300" key={activeCar.subtitle}>
                {activeCar.subtitle.split(' ').slice(0, Math.ceil(activeCar.subtitle.split(' ').length / 2)).join(' ')}<br />
                {activeCar.subtitle.split(' ').slice(Math.ceil(activeCar.subtitle.split(' ').length / 2)).join(' ')}
              </h2>
              <a href="#" className="group flex items-center gap-3 text-black text-[12px] font-semibold tracking-[0.15em] uppercase cursor-pointer w-max transition-opacity hover:opacity-80">
                <span className="relative">
                  Discover more
                  <span className="absolute left-0 -bottom-2 w-0 h-[1px] bg-black transition-all duration-300 group-hover:w-full opacity-50" />
                </span>
                <ArrowRight size={16} strokeWidth={1} className="group-hover:translate-x-1 transition-transform duration-300 ease-out" />
              </a>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-6">
                <span className="text-black font-medium text-[13px] tracking-widest font-sans transition-all duration-300">0{activeIndex + 1}</span>
                <div className="w-[120px] md:w-[200px] h-px bg-black/10 relative">
                  <div className="absolute left-0 top-0 h-full bg-black transition-all duration-500 ease-out" style={{ width: `${((activeIndex + 1) / CARS_DATA.length) * 100}%` }} />
                </div>
                <span className="text-[#444] font-medium text-[13px] tracking-widest font-sans">0{CARS_DATA.length}</span>
              </div>
              <div className="flex items-center gap-1 text-[#555]">
                <span className="text-[9px] tracking-[0.3em] uppercase pl-1">Navigate</span>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
    </div>
  );
}
