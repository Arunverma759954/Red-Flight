const deals = [
    {
        img: 'https://images.unsplash.com/photo-1565967511849-76a60a516170?q=80&w=1000&auto=format&fit=crop',
        alt: 'STOPOVER DEALS',
        title: ['STOPOVER', 'DEALS'],
        badge: 'One Ticket, Twice the Adventure',
        btn: 'View Deals',
    },
    {
        img: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?q=80&w=1000&auto=format&fit=crop',
        alt: 'CRUISE DEALS',
        title: ['CRUISE', 'DEALS'],
        btn: 'View Cruises',
    },
    {
        img: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?q=80&w=1000&auto=format&fit=crop',
        alt: 'TOUR DEALS',
        title: ['TOUR', 'DEALS'],
        btn: 'View Tours',
    },
    {
        img: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1000&auto=format&fit=crop',
        alt: 'YOUR NEXT ADVENTURE STARTS HERE',
        title: ['YOUR', 'NEXT', 'ADVENTURE', 'STARTS', 'HERE'],
        btn: 'Get in Touch',
    },
];

export default function Deals() {
    return (
        <section className="pt-24 pb-16 bg-white font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-end mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Deals recommended for you</h2>
                    <a href="#" className="hidden md:block text-brand-red font-bold underline decoration-2 underline-offset-4 hover:text-brand-dark transition-colors">
                        See all
                    </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {deals.map(({ img, alt, title, badge, btn }) => (
                        <div key={alt} className="group relative h-[400px] rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300">
                            <img
                                src={img}
                                alt={alt}
                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                            <div className="absolute inset-0 flex flex-col justify-between p-6">
                                <div className="mt-8 text-center">
                                    <h3 className="text-4xl font-black text-white uppercase leading-none drop-shadow-md pb-2 tracking-tighter">
                                        {title.map((line) => <span key={line} className="block">{line}</span>)}
                                    </h3>
                                    {badge && (
                                        <div className="mt-2 bg-brand-red text-white text-xs font-bold px-2 py-1 inline-block uppercase tracking-wider transform -skew-x-12">
                                            {badge}
                                        </div>
                                    )}
                                </div>
                                <div className="self-center">
                                    <button className="bg-white text-gray-900 border-none px-6 py-2 rounded-sm font-bold uppercase text-sm tracking-wide hover:bg-brand-red hover:text-white transition-colors duration-300">
                                        {btn}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 text-center md:hidden">
                    <a href="#" className="text-brand-red font-bold underline decoration-2 underline-offset-4">See all</a>
                </div>
            </div>
        </section>
    );
}
