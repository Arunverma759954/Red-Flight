const smallItems = [
    { img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=1000&auto=format&fit=crop', label: 'USA & Canada Cities' },
    { img: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?q=80&w=1000&auto=format&fit=crop', label: 'Mexico & Caribbean' },
    { img: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1000&auto=format&fit=crop', label: 'Thailand Beach' },
    { img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1000&auto=format&fit=crop', label: 'Bali Beach' },
];

export default function Destinations() {
    return (
        <section className="py-12 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-8">Hand-picked holiday deals</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 h-auto md:h-[600px] w-full">
                    {/* Large Item */}
                    <div className="md:col-span-2 md:row-span-2 relative rounded-xl overflow-hidden group cursor-pointer h-[400px] md:h-full">
                        <img
                            src="https://images.unsplash.com/photo-1540206351-d6465b3ac5c1?q=80&w=1000&auto=format&fit=crop"
                            alt="Pool"
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
                            <h3 className="text-white text-4xl font-black mb-4">
                                Hand-picked<br />hand-crafted<br />hands-on<br />holiday deals
                            </h3>
                            <button className="bg-white text-gray-900 mt-2 px-6 py-2 rounded-full w-max font-bold hover:bg-brand-red hover:text-white transition-colors">
                                Find a deal
                            </button>
                        </div>
                    </div>
                    {/* Small Items */}
                    {smallItems.map(({ img, label }) => (
                        <div key={label} className="relative rounded-xl overflow-hidden group cursor-pointer h-[200px] md:h-full">
                            <img
                                src={img}
                                alt={label}
                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black/20 flex items-end p-4">
                                <span className="text-white font-bold text-lg drop-shadow-md">{label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
