const articles = [
    {
        img: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?q=80&w=600&auto=format&fit=crop',
        title: 'What to Do at Doha Airport During a Layover',
        date: 'February 2 2026',
        read: '3 min read',
        excerpt: "Whether you have three hours or an overnight stay, here's how to make the most of your time...",
    },
    {
        img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?q=80&w=600&auto=format&fit=crop',
        title: 'The Ultimate Bucket List: Our Top 40 Travel Destinations',
        date: 'January 14 2026',
        read: '3 min read',
        excerpt: "Whether you have three hours or an overnight stay, here's how to make the most of your time...",
    },
    {
        img: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=600&auto=format&fit=crop',
        title: 'Top Things To Do Around The North Island of New Zealand',
        date: 'January 9 2026',
        read: '3 min read',
        excerpt: "Whether you have three hours or an overnight stay, here's how to make the most of your time...",
    },
    {
        img: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=600&auto=format&fit=crop',
        title: '5-Day South Island Itinerary: What to Do & See',
        date: 'January 9 2026',
        read: '3 min read',
        excerpt: "Whether you have three hours or an overnight stay, here's how to make the most of your time...",
    },
];

export default function Inspiration() {
    return (
        <section className="py-12 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900">New views from the Window Seat</h2>
                        <p className="text-gray-600 mt-2">Get the latest inspo before you touch down</p>
                    </div>
                    <div className="flex gap-2">
                        <button className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-brand-red hover:text-white transition-colors">
                            <span className="sr-only">Previous</span>&larr;
                        </button>
                        <button className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-brand-red hover:text-white transition-colors">
                            <span className="sr-only">Next</span>&rarr;
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {articles.map(({ img, title, date, read, excerpt }) => (
                        <div key={title} className="group cursor-pointer">
                            <div className="relative h-[400px] w-full overflow-hidden rounded-[100px] mb-6">
                                <img
                                    src={img}
                                    alt={title}
                                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 leading-tight group-hover:text-brand-red transition-colors mb-2">
                                    {title}
                                </h3>
                                <p className="text-gray-500 text-xs uppercase tracking-wide">{date} • {read}</p>
                                <p className="text-gray-600 text-sm mt-3 line-clamp-3">{excerpt}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
