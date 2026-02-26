import { useLocation, useNavigate } from 'react-router-dom';
import { Plane, ArrowLeft, Clock, AlertCircle, RefreshCw } from 'lucide-react';

// Format duration from minutes to "2h 30m"
function formatDuration(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}m`;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

// Format price with currency symbol
function formatPrice(amount, currency) {
    const cur = (currency || 'INR').toUpperCase();
    const symbols = { INR: '₹', USD: '$', GBP: '£', EUR: '€', AED: 'د.إ' };
    const sym = symbols[cur] || cur + ' ';
    return `${sym}${Math.round(amount).toLocaleString('en-IN')}`;
}

// Safe time formatter
function formatTime(isoStr) {
    if (!isoStr) return '--:--';
    try {
        return new Date(isoStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch {
        return isoStr.substring(11, 16) || '--:--';
    }
}

// Airline logo placeholder (colored circle with code)
function AirlineBadge({ code, name }) {
    const colors = {
        '6E': '#1a3aa8', 'AI': '#d62828', 'SG': '#e63946', 'UK': '#7b2d8b',
        'G8': '#f4a261', 'I5': '#e63946', 'EK': '#c9182e', 'QR': '#6e0d25',
        'EY': '#b5861b', 'BA': '#003580', 'LH': '#00358e', 'SQ': '#003b5c',
    };
    const bg = colors[code] || '#334155';
    return (
        <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0 shadow"
            style={{ background: bg }}
            title={name}
        >
            {code}
        </div>
    );
}

export default function FlightResults() {
    const location = useLocation();
    const navigate = useNavigate();
    const { flights = [], searchParams = {} } = location.state || {};

    const isDemo = flights.some(f => f.isDemo);

    if (!flights || flights.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
                    <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-red-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">No Flights Found</h2>
                    <p className="text-gray-500 mb-6">
                        We couldn't find flights for your search. Try changing the dates or airports.
                    </p>
                    <button
                        onClick={() => navigate('/')}
                        className="bg-brand-dark text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-red transition-all shadow-lg inline-flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" /> New Search
                    </button>
                </div>
            </div>
        );
    }

    const cheapestPrice = Math.min(...flights.map(f => f.price?.total || Infinity));
    const cheapestCurrency = flights[0]?.price?.currency || 'INR';

    return (
        <div className="min-h-screen bg-gray-50 pb-20">

            {/* Demo data notice */}
            {isDemo && (
                <div className="bg-amber-50 border-b border-amber-200 py-2 px-4">
                    <div className="max-w-5xl mx-auto text-center text-amber-800 text-sm font-medium">
                        ⚠️ Showing sample flight data for demonstration. Real Sabre API results will replace these once the API connection is active.
                    </div>
                </div>
            )}

            {/* Header / Summary */}
            <div className="bg-brand-dark text-white pt-8 pb-12 px-4">
                <div className="max-w-5xl mx-auto">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 text-gray-300 hover:text-white mb-6 transition-colors text-sm font-medium"
                    >
                        <ArrowLeft className="w-4 h-4" /> Edit Search
                    </button>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                {searchParams.origin || 'Origin'} → {searchParams.destination || 'Destination'}
                            </h1>
                            <p className="text-gray-400 font-medium mt-1">
                                {searchParams.departureDate && new Date(searchParams.departureDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                {' · '}
                                {searchParams.passengers || 1} Passenger{(searchParams.passengers || 1) > 1 ? 's' : ''}
                                {' · '}
                                {(searchParams.travelClass || 'Economy').replace(/_/g, ' ')}
                            </p>
                        </div>
                        <div className="bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-md border border-white/20 text-center">
                            <span className="text-gray-300 text-xs font-semibold uppercase tracking-wider block mb-1">Cheapest from</span>
                            <div className="text-2xl font-bold">{formatPrice(cheapestPrice, cheapestCurrency)}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="max-w-5xl mx-auto px-4 mt-4 mb-2">
                <p className="text-sm text-gray-500 font-medium">
                    {flights.length} flight{flights.length !== 1 ? 's' : ''} found
                    {isDemo && <span className="ml-2 text-amber-600">(demo)</span>}
                </p>
            </div>

            {/* Results List */}
            <div className="max-w-5xl mx-auto px-4 -mt-2 space-y-3">
                {flights.map((flight, idx) => {
                    const leg = flight.legs?.[0];
                    const seg = leg?.segments?.[0];
                    if (!leg || !seg) return null;

                    const isReturn = flight.legs?.length > 1;

                    return (
                        <div
                            key={flight.id || idx}
                            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 group"
                        >
                            <div className="p-4 md:p-5 flex flex-col md:flex-row items-center gap-4">

                                {/* Airline Info */}
                                <div className="flex items-center gap-3 w-full md:w-44 shrink-0">
                                    <AirlineBadge code={seg.airline} name={seg.airlineName} />
                                    <div>
                                        <div className="font-bold text-gray-900 text-sm leading-tight">
                                            {seg.airlineName || seg.airline}
                                        </div>
                                        <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                                            {seg.airline}-{seg.flightNumber}
                                        </div>
                                        {seg.aircraft && (
                                            <div className="text-[10px] text-gray-400 mt-0.5">{seg.aircraft}</div>
                                        )}
                                    </div>
                                </div>

                                {/* Flight Path - Outbound */}
                                <div className="flex-1 w-full">
                                    <FlightLeg leg={leg} label={isReturn ? 'Outbound' : null} />

                                    {/* Return leg if round trip */}
                                    {isReturn && flight.legs[1] && (
                                        <div className="mt-3 pt-3 border-t border-dashed border-gray-200">
                                            <FlightLeg leg={flight.legs[1]} label="Return" />
                                        </div>
                                    )}
                                </div>

                                {/* Price / Action */}
                                <div className="flex items-center justify-between md:flex-col md:items-end gap-2 w-full md:w-40 shrink-0 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 pl-0 md:pl-5">
                                    <div className="text-center md:text-right">
                                        <div className="text-2xl font-black text-brand-dark">
                                            {formatPrice(flight.price.total, flight.price.currency)}
                                        </div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">
                                            Per Passenger
                                        </div>
                                        {flight.price.tax > 0 && (
                                            <div className="text-[10px] text-gray-400 mt-0.5">
                                                incl. {formatPrice(flight.price.tax, flight.price.currency)} tax
                                            </div>
                                        )}
                                    </div>
                                    <button className="bg-brand-red text-white px-5 py-2.5 rounded-xl font-bold hover:bg-brand-dark transition-all shadow-md text-sm whitespace-nowrap">
                                        Book Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function FlightLeg({ leg, label }) {
    const seg = leg?.segments?.[0];
    if (!leg || !seg) return null;

    return (
        <div>
            {label && (
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</div>
            )}
            <div className="flex items-center gap-3">
                {/* Depart */}
                <div className="text-center min-w-[52px]">
                    <div className="text-xl font-bold text-gray-900">{formatTime(leg.departureTime)}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{leg.origin}</div>
                    {seg.departure?.terminal && (
                        <div className="text-[9px] text-gray-400">T{seg.departure.terminal}</div>
                    )}
                </div>

                {/* Line */}
                <div className="flex-1 flex flex-col items-center px-2">
                    <div className="text-[10px] font-bold text-gray-400 flex items-center gap-1 mb-1">
                        <Clock className="w-3 h-3" />
                        {formatDuration(leg.totalDuration)}
                    </div>
                    <div className="w-full flex items-center gap-1">
                        <div className="flex-1 h-[2px] bg-gray-200 rounded-full" />
                        <Plane className="w-3 h-3 text-brand-red" />
                        <div className="flex-1 h-[2px] bg-gray-200 rounded-full" />
                    </div>
                    <div className="text-[10px] font-bold mt-1 uppercase tracking-widest" style={{
                        color: leg.stops === 0 ? '#22c55e' : '#f59e0b'
                    }}>
                        {leg.stops === 0 ? 'Non-stop' : `${leg.stops} Stop${leg.stops > 1 ? 's' : ''}`}
                    </div>
                </div>

                {/* Arrive */}
                <div className="text-center min-w-[52px]">
                    <div className="text-xl font-bold text-gray-900">{formatTime(leg.arrivalTime)}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{leg.destination}</div>
                </div>
            </div>
        </div>
    );
}
