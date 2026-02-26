const footerCols = [
    {
        title: 'Site Quick Links',
        links: ['Flights', 'Holidays', 'Cruise', 'Tours', 'Car Hire'],
    },
    {
        title: 'Company',
        links: ['About Us', 'Careers', 'Press Centre', 'Sustainability'],
    },
    {
        title: 'Help',
        links: ['FAQs', 'Contact Us', 'Manage Booking', 'Travel Insurance'],
    },
    {
        title: 'Legal',
        links: ['Privacy Policy', 'Cookie Policy', 'Terms & Conditions', 'Accessibility'],
    },
];

export default function Footer() {
    return (
        <footer className="bg-gray-100 pt-16 pb-8 border-t border-gray-200 text-gray-700 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
                    {footerCols.map(({ title, links }) => (
                        <div key={title}>
                            <h3 className="font-bold text-gray-900 mb-4 uppercase text-sm tracking-wide">{title}</h3>
                            <ul className="space-y-3 text-sm">
                                {links.map((link) => (
                                    <li key={link}>
                                        <a href="#" className="hover:text-brand-red transition-colors">{link}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <img
                            src="/assets/images/logo.png"
                            alt="RedeFlights Logo"
                            className="h-10 w-auto object-contain"
                        />
                    </div>
                    <p className="text-xs text-gray-400 text-center">
                        &copy; {new Date().getFullYear()} RedeFlights. All rights reserved.
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                        <a href="#" className="hover:text-brand-red">Privacy</a>
                        <a href="#" className="hover:text-brand-red">Terms</a>
                        <a href="#" className="hover:text-brand-red">Cookies</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
