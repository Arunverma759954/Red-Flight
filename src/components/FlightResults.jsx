import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plane, ArrowLeft, Clock, AlertCircle, RefreshCw, SlidersHorizontal, Filter } from 'lucide-react';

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

const INR_TO_USD_RATE = 1 / 83; // approximate conversion for display only
const API_BASE_URL = "https://flight-backend-rtuo.onrender.com";
const TODAY_DATE = new Date().toISOString().split('T')[0];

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
    const { flights: initialFlights = [], searchParams = {} } = location.state || {};

    const [currentFlights, setCurrentFlights] = useState(initialFlights);
    const [currentSearch, setCurrentSearch] = useState(searchParams);

    const [currencyView, setCurrencyView] = useState('INR'); // 'INR' | 'USD'
    const [sortBy, setSortBy] = useState('cheapest'); // 'cheapest' | 'fastest' | 'earliest'
    const [stopsFilter, setStopsFilter] = useState('any'); // 'any' | 'nonstop' | 'stops'

    const [departDate, setDepartDate] = useState(searchParams.departureDate || '');
    const [returnDate, setReturnDate] = useState(searchParams.returnDate || '');
    const [passengers, setPassengers] = useState(searchParams.passengers || 1);
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState(null);

    const isDemo = currentFlights.some(f => f.isDemo);

    if (!currentFlights || currentFlights.length === 0) {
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

    const cheapestPrice = Math.min(...currentFlights.map(f => f.price?.total || Infinity));
    const cheapestCurrency = currentFlights[0]?.price?.currency || 'INR';

    const formatDisplayPrice = (amount, currency) => {
        const baseCurrency = (currency || 'INR').toUpperCase();

        if (currencyView === 'USD' && baseCurrency === 'INR') {
            const converted = amount * INR_TO_USD_RATE;
            return formatPrice(converted, 'USD');
        }

        return formatPrice(amount, baseCurrency);
    };

    const getMaxStops = flight =>
        Math.max(...(flight.legs || []).map(l => l.stops ?? 0), 0);

    const getTotalDuration = flight =>
        (flight.legs || []).reduce((sum, l) => sum + (l.totalDuration || 0), 0);

    const getDepartureTime = flight => {
        const firstLeg = flight.legs?.[0];
        if (!firstLeg?.departureTime) return Number.POSITIVE_INFINITY;
        return new Date(firstLeg.departureTime).getTime();
    };

    const filteredAndSortedFlights = useMemo(() => {
        let result = [...currentFlights];

        if (stopsFilter === 'nonstop') {
            result = result.filter(f => getMaxStops(f) === 0);
        } else if (stopsFilter === 'stops') {
            result = result.filter(f => getMaxStops(f) > 0);
        }

        result.sort((a, b) => {
            if (sortBy === 'cheapest') {
                return (a.price?.total || Infinity) - (b.price?.total || Infinity);
            }
            if (sortBy === 'fastest') {
                return getTotalDuration(a) - getTotalDuration(b);
            }
            // earliest departure
            return getDepartureTime(a) - getDepartureTime(b);
        });

        return result;
    }, [currentFlights, sortBy, stopsFilter]);

    const handleInlineModify = async (e) => {
        e.preventDefault();
        setUpdateError(null);

        const base = currentSearch || {};
        const effectiveDeparture = departDate || base.departureDate || '';
        const effectiveReturn =
            (base.tripType || 'round_trip') === 'round_trip'
                ? (returnDate || base.returnDate || null)
                : null;

        if (!effectiveDeparture) {
            setUpdateError('Please select a departure date.');
            return;
        }

        const searchData = {
            origin: base.origin,
            destination: base.destination,
            departureDate: effectiveDeparture,
            returnDate: effectiveReturn,
            passengers,
            travelClass: base.travelClass || 'ECONOMY',
            tripType: base.tripType || 'round_trip',
        };

        setIsUpdating(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/flights/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(searchData),
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || 'Failed to fetch flights');
            }

            const data = await response.json();
            setCurrentFlights(data);
            setCurrentSearch(prev => ({
                ...prev,
                departureDate: searchData.departureDate,
                returnDate: searchData.returnDate,
                passengers: searchData.passengers,
            }));
        } catch (error) {
            setUpdateError(error.message || 'Something went wrong while updating search.');
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 pb-20">

            {/* Demo data notice */}
            {isDemo && (
                <div className="bg-amber-50 border-b border-amber-200 py-2 px-4">
                    <div className="max-w-6xl mx-auto text-center text-amber-800 text-sm font-medium">
                        ⚠️ Showing sample flight data for demonstration. Real Sabre API results will replace these once the API connection is active.
                    </div>
                </div>
            )}

            {/* Header / Summary */}
            <div className="bg-brand-dark text-white pt-8 pb-16 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                                {currentSearch.origin || 'Origin'} → {currentSearch.destination || 'Destination'}
                            </h1>
                            <p className="text-gray-300 font-medium mt-1">
                                {(currentSearch.departureDate || departDate) && new Date(currentSearch.departureDate || departDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                {' · '}
                                {passengers} Passenger{passengers > 1 ? 's' : ''}
                                {' · '}
                                {(currentSearch.travelClass || 'Economy').replace(/_/g, ' ')}
                            </p>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                            <div className="inline-flex bg-white/10 rounded-full p-1 border border-white/20">
                                <button
                                    onClick={() => setCurrencyView('INR')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${currencyView === 'INR' ? 'bg-white text-brand-dark' : 'text-gray-200 hover:bg-white/10'}`}
                                >
                                    INR
                                </button>
                                <button
                                    onClick={() => setCurrencyView('USD')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${currencyView === 'USD' ? 'bg-white text-brand-dark' : 'text-gray-200 hover:bg-white/10'}`}
                                >
                                    USD
                                </button>
                            </div>
                            <div className="bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-md border border-white/20 text-center">
                                <span className="text-gray-300 text-xs font-semibold uppercase tracking-wider block mb-1">Cheapest from</span>
                                <div className="text-2xl font-bold">{formatDisplayPrice(cheapestPrice, cheapestCurrency)}</div>
                                {currencyView === 'USD' && (
                                    <p className="text-[10px] text-gray-300 mt-1">Approx. converted from INR</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Inline modify search bar */}
            <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-10">
                <form
                    onSubmit={handleInlineModify}
                    className="bg-white rounded-2xl shadow-xl border border-gray-100 px-4 py-4 md:px-6 md:py-5 flex flex-col md:flex-row gap-4 items-end"
                >
                    <div className="flex-1 w-full flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Route</p>
                            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-gray-900">
                                <span className="px-2 py-1 rounded-md bg-gray-100">
                                    {currentSearch.origin || 'Origin'}
                                </span>
                                <span className="text-gray-400">→</span>
                                <span className="px-2 py-1 rounded-md bg-gray-100">
                                    {currentSearch.destination || 'Destination'}
                                </span>
                            </div>
                        </div>
                        <div className="flex-1 grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Depart</p>
                                <input
                                    type="date"
                                    min={TODAY_DATE}
                                    value={departDate}
                                    onChange={(e) => setDepartDate(e.target.value)}
                                    className="w-full border border-gray-300 rounded-md py-2 px-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent bg-white"
                                />
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Return</p>
                                <input
                                    type="date"
                                    min={departDate || TODAY_DATE}
                                    value={returnDate}
                                    onChange={(e) => setReturnDate(e.target.value)}
                                    className="w-full border border-gray-300 rounded-md py-2 px-3 text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent bg-white"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex items-end gap-4 w-full md:w-auto">
                        <div>
                            <p className="text-[11px] font-semibold text-gray-500 uppercase mb-1">Passengers</p>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPassengers(p => Math.max(1, p - 1))}
                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-sm font-bold hover:bg-gray-50"
                                >
                                    -
                                </button>
                                <span className="w-6 text-center text-sm font-bold text-gray-900">
                                    {passengers}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setPassengers(p => p + 1)}
                                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center text-sm font-bold hover:bg-gray-50"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={isUpdating}
                            className={`bg-brand-dark text-white px-6 md:px-8 py-2.5 rounded-xl font-bold text-sm md:text-base shadow-lg flex items-center justify-center gap-2 whitespace-nowrap ${isUpdating ? 'opacity-80 cursor-not-allowed' : 'hover:bg-brand-red'}`}
                        >
                            {isUpdating ? (
                                <>
                                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                'Update search'
                            )}
                        </button>
                    </div>
                </form>
                {updateError && (
                    <p className="text-xs text-red-500 mt-2 font-medium">
                        {updateError}
                    </p>
                )}
            </div>

            <div className="max-w-7xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Filters / Summary */}
                <aside className="lg:col-span-3 space-y-4">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <SlidersHorizontal className="w-4 h-4 text-brand-red" />
                                <h2 className="text-sm font-bold text-gray-900 tracking-tight">Filters</h2>
                            </div>
                            <p className="text-[11px] text-gray-400 font-medium">
                                {filteredAndSortedFlights.length} of {currentFlights.length} flights
                            </p>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-2">Stops</p>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => setStopsFilter('any')}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${stopsFilter === 'any'
                                                ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                                                : 'border-gray-200 text-gray-700 hover:border-brand-red/60 hover:text-brand-red'
                                            }`}
                                    >
                                        Any
                                    </button>
                                    <button
                                        onClick={() => setStopsFilter('nonstop')}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${stopsFilter === 'nonstop'
                                                ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                                                : 'border-gray-200 text-gray-700 hover:border-brand-red/60 hover:text-brand-red'
                                            }`}
                                    >
                                        Non-stop
                                    </button>
                                    <button
                                        onClick={() => setStopsFilter('stops')}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${stopsFilter === 'stops'
                                                ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                                                : 'border-gray-200 text-gray-700 hover:border-brand-red/60 hover:text-brand-red'
                                            }`}
                                    >
                                        1+ stops
                                    </button>
                                </div>
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold text-gray-500 uppercase mb-2">Sort by</p>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => setSortBy('cheapest')}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${sortBy === 'cheapest'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                                : 'border-gray-200 text-gray-700 hover:border-brand-red/60 hover:text-brand-red'
                                            }`}
                                    >
                                        Cheapest
                                    </button>
                                    <button
                                        onClick={() => setSortBy('fastest')}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${sortBy === 'fastest'
                                                ? 'bg-sky-50 text-sky-700 border-sky-300'
                                                : 'border-gray-200 text-gray-700 hover:border-brand-red/60 hover:text-brand-red'
                                            }`}
                                    >
                                        Fastest
                                    </button>
                                    <button
                                        onClick={() => setSortBy('earliest')}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${sortBy === 'earliest'
                                                ? 'bg-amber-50 text-amber-700 border-amber-300'
                                                : 'border-gray-200 text-gray-700 hover:border-brand-red/60 hover:text-brand-red'
                                            }`}
                                    >
                                        Earliest departure
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="hidden lg:block bg-gradient-to-br from-brand-dark to-brand-red rounded-2xl shadow-md text-white p-4">
                        <div className="flex items-center gap-3 mb-2">
                            <Filter className="w-4 h-4" />
                            <p className="text-sm font-bold tracking-tight">Tip</p>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed">
                            Choose <span className="font-semibold">Fastest</span> to see options with the shortest total travel time, or{' '}
                            <span className="font-semibold">Non-stop</span> to avoid layovers.
                        </p>
                    </div>
                </aside>

                {/* Results List */}
                <div className="lg:col-span-9 space-y-3 -mt-1">
                    <div className="mb-2">
                        <p className="text-sm text-gray-500 font-medium">
                            {filteredAndSortedFlights.length} flight{filteredAndSortedFlights.length !== 1 ? 's' : ''} found
                            {isDemo && <span className="ml-2 text-amber-600">(demo)</span>}
                        </p>
                    </div>

                    {filteredAndSortedFlights.map((flight, idx) => {
                    const leg = flight.legs?.[0];
                    const seg = leg?.segments?.[0];
                    if (!leg || !seg) return null;

                    const isReturn = flight.legs?.length > 1;

                    const maxStops = getMaxStops(flight);
                    const isCheapest = (flight.price?.total || Infinity) === cheapestPrice;

                    return (
                        <div
                            key={flight.id || idx}
                            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 group relative"
                        >
                            {isCheapest && (
                                <div className="absolute top-3 left-3">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wide border border-emerald-200">
                                        Best value
                                    </span>
                                </div>
                            )}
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
                                <div className="flex items-center justify-between md:flex-col md:items-end gap-2 w-full md:w-44 shrink-0 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 pl-0 md:pl-5">
                                    <div className="text-center md:text-right">
                                        <div className="text-2xl font-black text-brand-dark">
                                            {formatDisplayPrice(flight.price.total, flight.price.currency)}
                                        </div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">
                                            Per Passenger
                                        </div>
                                        {maxStops === 0 && (
                                            <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Non-stop
                                            </div>
                                        )}
                                        {flight.price.tax > 0 && (
                                            <div className="text-[10px] text-gray-400 mt-0.5">
                                                incl. {formatDisplayPrice(flight.price.tax, flight.price.currency)} tax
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
        </div>
    );
}

function FlightLeg({ leg, label }) {
    const segments = leg?.segments || [];
    const seg = segments[0];
    if (!leg || !seg) return null;

    const viaAirports = segments
        .slice(0, -1)
        .map(s => s?.arrival?.airport || s?.arrival?.iataCode)
        .filter(Boolean);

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
                    {viaAirports.length > 0 && (
                        <div className="text-[9px] text-gray-400 mt-0.5">
                            Via {viaAirports.join(', ')}
                        </div>
                    )}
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
