import { useState } from 'react';
import {
    Menu, X, Plane, PalmtreeIcon, Briefcase, Bus, Ship, Tag, Car,
    ChevronDown, User
} from 'lucide-react';

const navItems = [
    { icon: Plane, label: 'Flights' },
    { icon: PalmtreeIcon, label: 'Holidays' },
    { icon: Briefcase, label: 'Tailor-Made' },
    { icon: Bus, label: 'Tours' },
    // { icon: Ship, label: 'Cruises' },
    { icon: Tag, label: 'Deals' },
    // { icon: Car, label: 'Cars' },
];

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <header className="w-full flex flex-col font-sans relative z-40">
            {/* Mobile Header */}
            <div className="md:hidden bg-brand-red text-white h-20 flex items-center justify-between px-3 sticky top-0 z-50 overflow-hidden">
                <div className="flex items-center gap-2">
                    <button id="mobile-menu-btn" className="shrink-0" onClick={() => setIsMenuOpen(true)}>
                        <Menu className="w-8 h-8" />
                    </button>
                    <a href="#" className="flex items-center relative">
                        <div className="w-44 h-10"></div>
                        <img
                            src="/assets/images/logo.png"
                            alt="RedeFlights Logo"
                            className="h-48 w-auto object-contain absolute top-[-4.5rem] left-[-0.5rem] z-50 min-w-[160px]"
                        />
                    </a>
                </div>
                <div className="flex items-center gap-3 font-bold text-sm shrink-0">
                    <a href="#" className="whitespace-nowrap">Get a quote</a>
                    <a href="#"><User className="w-6 h-6" /></a>
                </div>
            </div>

            {/* Mobile Secondary Nav (Scrollable) */}
            <div className="md:hidden bg-brand-red border-t border-red-800/30 w-full overflow-x-auto no-scrollbar overscroll-x-contain">
                <ul className="flex items-center gap-6 px-4 h-12 min-w-max text-white text-sm font-bold">
                    {navItems.map(({ icon: Icon, label }) => (
                        <li key={label}>
                            <a href="#" className="flex items-center gap-2">
                                <Icon className="w-4 h-4" /><span>{label}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Desktop Header */}
            <div className="hidden md:block">
                {/* Top Bar */}
                <div className="bg-brand-red text-white h-12 border-b border-red-800/20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-full text-sm font-medium">
                        <div className="flex items-center gap-2">
                            <a href="#" className="flex items-center relative">
                                <div className="w-[550px] h-10"></div>
                                <img
                                    src="/assets/images/logo.png"
                                    alt="RedeFlights Logo"
                                    className="h-64 w-auto object-contain absolute top-[-7rem] left-[-4rem] z-[100] min-w-[350px]"
                                />
                            </a>
                        </div>
                        <div className="hidden md:flex items-center gap-6">
                            <div className="group relative">
                                <button className="flex items-center gap-1 hover:text-white/80 transition-colors">
                                    Help <ChevronDown className="w-3 h-3" />
                                </button>
                            </div>
                            <a href="#" className="flex items-center gap-1 hover:text-white/80 transition-colors">
                                Manage booking
                            </a>
                            <a href="#" className="flex items-center gap-1 hover:text-white/80 transition-colors">
                                <User className="w-4 h-4" /> Sign In
                            </a>
                        </div>
                    </div>
                </div>

                {/* Main Navigation */}
                <div className="bg-brand-red border-b border-red-700 shadow-sm z-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <nav className="flex items-center justify-between">
                            <ul className="flex items-center h-20 gap-5">
                                {navItems.map(({ icon: Icon, label }) => (
                                    <li key={label} className="h-full">
                                        <a href="#" className="group h-full flex items-center gap-2 text-white hover:text-white/80 hover:border-b-4 hover:border-white transition-all px-1">
                                            <Icon className="w-5 h-5 stroke-[1.5] group-hover:scale-110 transition-transform duration-200" />
                                            <span className="text-sm font-bold tracking-tight">{label}</span>
                                        </a>
                                    </li>
                                ))}
                                <li className="h-full flex items-center ml-4">
                                    <button className="flex items-center gap-1 text-white hover:text-white/80 font-bold text-sm">
                                        More <ChevronDown className="w-4 h-4" />
                                    </button>
                                </li>
                            </ul>
                            <div className="hidden lg:flex items-center gap-6 ml-auto pl-8 border-l border-red-500 h-10 my-auto text-white font-bold text-sm">
                                <a href="#" className="hover:underline whitespace-nowrap">Get a quote</a>
                                <a href="#" className="hover:underline">Stores</a>
                                <a href="tel:02081274273" className="flex items-center gap-2 hover:opacity-80 whitespace-nowrap">
                                    <span className="text-lg">📞</span> 0208 127 4273
                                </a>
                            </div>
                        </nav>
                    </div>
                </div>
            </div>

            {/* Mobile Drawer Overlay */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-50 flex font-sans md:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setIsMenuOpen(false)}></div>
                    <div className="relative w-[300px] h-full bg-white flex flex-col shadow-xl overflow-y-auto">
                        <div className="flex items-center justify-between p-4 border-b">
                            <button onClick={() => setIsMenuOpen(false)}>
                                <X className="w-6 h-6 text-gray-700" />
                            </button>
                            <div className="flex items-center gap-4">
                                <a href="#" className="text-brand-red font-bold">
                                    <User className="w-6 h-6" />
                                </a>
                            </div>
                        </div>
                        <div className="flex flex-col py-2">
                            {navItems.map(({ icon: Icon, label }) => (
                                <div key={label} className="border-b border-gray-100">
                                    <a href="#" className="flex items-center justify-between px-6 py-4 text-gray-800 font-bold hover:bg-gray-50">
                                        <span className="flex items-center gap-3"><Icon className="w-5 h-5" /> {label}</span>
                                        <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </a>
                                </div>
                            ))}
                            <div className="border-b border-gray-100">
                                <button className="w-full flex items-center justify-between px-6 py-4 text-gray-800 font-bold hover:bg-gray-50">
                                    <span>More</span>
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                </button>
                            </div>
                            <div className="border-b border-gray-100">
                                <button className="w-full flex items-center justify-between px-6 py-4 text-gray-800 font-bold hover:bg-gray-50">
                                    <span>Help</span>
                                    <ChevronDown className="w-4 h-4 text-gray-400" />
                                </button>
                            </div>
                            <div className="border-b border-gray-100">
                                <a href="#" className="flex items-center justify-between px-6 py-4 text-gray-800 font-bold hover:bg-gray-50">
                                    <span>Manage booking</span>
                                </a>
                            </div>
                        </div>
                        <div className="mt-auto p-6 border-t bg-gray-50">
                            <div className="flex flex-col gap-4 text-sm font-bold text-gray-700">
                                <a href="#">Get a quote</a>
                                <a href="#">Stores</a>
                                <a href="tel:08082960639" className="flex items-center gap-2">
                                    <span className="text-lg">📞</span> 0808 296 0639
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
