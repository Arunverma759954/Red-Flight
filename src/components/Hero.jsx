import SearchForm from './SearchForm';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
    return (
        <section className="relative w-full mb-[23rem] md:mb-32">
            <div className="relative w-full h-[600px] md:h-[600px] flex flex-col md:flex-row items-center md:justify-center justify-start pt-24 md:pt-0 bg-gray-900 overflow-visible">
                {/* Background Image */}
                <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1920&auto=format&fit=crop"
                    alt="Tropical Beach Paradise"
                    className="absolute inset-0 w-full h-full object-cover opacity-90"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10"></div>

                {/* Content */}
                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center pb-20">
                    <h1 className="text-white text-5xl md:text-7xl lg:text-9xl font-black uppercase tracking-tighter drop-shadow-lg mb-4">
                        New Zealand
                    </h1>
                    <div className="bg-brand-red text-white text-xl md:text-3xl font-black uppercase px-6 py-2 transform -skew-x-12 mb-4 shadow-xl">
                        <span className="block transform skew-x-12">Holidays</span>
                    </div>

                    {/* Price Tag */}
                    <div className="flex flex-col md:flex-row items-center gap-3 md:gap-6 mt-2">
                        <div className="bg-white flex shadow-2xl rounded-sm overflow-hidden transform hover:scale-105 transition-transform duration-300">
                            <div className="bg-brand-red text-white px-3 py-2 md:px-4 md:py-3 flex items-center justify-center">
                                <span className="text-lg md:text-2xl font-black uppercase leading-tight text-center">
                                    Save<br /><span className="text-xs md:text-sm font-normal text-white/80">UP TO</span>
                                </span>
                            </div>
                            <div className="px-4 py-2 md:px-6 flex items-baseline gap-1 text-brand-red">
                                <span className="text-xl md:text-2xl font-bold">£</span>
                                <span className="text-4xl md:text-6xl font-black tracking-tighter">689</span>
                                <span className="text-[0.6rem] md:text-xs text-gray-400 font-medium self-start mt-2">*</span>
                                <span className="text-[0.6rem] md:text-xs text-gray-500 font-bold self-end mb-2 ml-1">PER PERSON</span>
                            </div>
                        </div>
                        <button className="bg-white text-brand-dark hover:bg-brand-dark hover:text-white transition-colors px-6 py-3 md:px-10 md:py-4 rounded-sm font-bold text-base md:text-lg uppercase tracking-wide shadow-lg flex items-center gap-2">
                            View Sale <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="mt-8 text-white text-sm font-medium drop-shadow-md tracking-wider uppercase opacity-90">
                        100% PURE NEW ZEALAND
                    </div>
                </div>

                {/* Floating Search Form */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-[62%] md:translate-y-1/2 z-30 w-[95%] max-w-7xl px-4">
                    <SearchForm />
                </div>
            </div>
        </section>
    );
}
