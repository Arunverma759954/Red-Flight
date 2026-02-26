import { Star } from 'lucide-react';

export default function TrustPilot() {
    return (
        <section className="py-12 bg-white border-t border-gray-100">
            <div className="max-w-7xl mx-auto px-4 text-center">
                <div className="flex flex-col items-center justify-center gap-2 mb-4">
                    <h3 className="text-2xl font-bold text-gray-900">Excellent</h3>
                    <div className="flex bg-[#00b67a] px-3 py-1 gap-1 rounded-sm text-white">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className="fill-white w-5 h-5" />
                        ))}
                    </div>
                </div>
                <p className="text-gray-600">
                    <span className="font-bold text-gray-900">4.9</span> out of 5 based on{' '}
                    <span className="font-bold text-gray-900">40,536</span> reviews on{' '}
                    <span className="text-[#00b67a] font-bold flex items-center justify-center gap-1 mt-1">
                        <Star className="fill-[#00b67a] w-5 h-5" /> Trustpilot
                    </span>
                </p>
            </div>
        </section>
    );
}
