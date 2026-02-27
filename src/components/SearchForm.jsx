import { useState, useRef, useEffect } from 'react';
import { Plane, Hotel, Car, ChevronDown, Calendar, Users, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const tabs = [
    { icon: Plane, label: 'Flights' },
    { icon: Hotel, label: 'Flight + Hotel' },
    { icon: Car, label: 'Flight + Car' },
];

const tripTypes = ['One way', 'Round trip', 'Multi-city'];
const travelClasses = ['Economy', 'Premium Economy', 'Business', 'First Class'];

const API_BASE_URL = "https://flight-backend-rtuo.onrender.com";
const TODAY_DATE = new Date().toISOString().split('T')[0];

export default function SearchForm() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(0);
    const [tripType, setTripType] = useState('Round trip');
    const [travelClass, setTravelClass] = useState('Economy');

    // Dropdown States
    const [isTripTypeOpen, setIsTripTypeOpen] = useState(false);
    const [isClassOpen, setIsClassOpen] = useState(false);
    const [isPassengersOpen, setIsPassengersOpen] = useState(false);

    // Passenger States
    const [passengers, setPassengers] = useState({
        adults: 1,
        children: 0,
        infants: 0
    });

    // Search States
    const [fromCity, setFromCity] = useState('');
    const [toCity, setToCity] = useState('');
    const [departDate, setDepartDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Autocomplete States
    const [suggestions, setSuggestions] = useState({ from: [], to: [] });
    const [showSuggestions, setShowSuggestions] = useState({ from: false, to: false });

    const totalPassengers = passengers.adults + passengers.children + passengers.infants;

    // Refs for clicking outside
    const tripTypeRef = useRef(null);
    const classRef = useRef(null);
    const passRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (tripTypeRef.current && !tripTypeRef.current.contains(event.target)) setIsTripTypeOpen(false);
            if (classRef.current && !classRef.current.contains(event.target)) setIsClassOpen(false);
            if (passRef.current && !passRef.current.contains(event.target)) setIsPassengersOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Autocomplete Effect
    useEffect(() => {
        const fetchSuggestions = async (q, type) => {
            if (q.length < 2) return;
            try {
                const res = await fetch(`${API_BASE_URL}/api/flights/suggestions?q=${encodeURIComponent(q)}`);
                const data = await res.json();
                setSuggestions(prev => ({ ...prev, [type]: data }));
                setShowSuggestions(prev => ({ ...prev, [type]: true }));
            } catch (e) { console.error(e); }
        };

        const timerFrom = setTimeout(() => fetchSuggestions(fromCity, 'from'), 300);
        return () => clearTimeout(timerFrom);
    }, [fromCity]);

    useEffect(() => {
        const fetchSuggestions = async (q, type) => {
            if (q.length < 2) return;
            try {
                const res = await fetch(`${API_BASE_URL}/api/flights/suggestions?q=${encodeURIComponent(q)}`);
                const data = await res.json();
                setSuggestions(prev => ({ ...prev, [type]: data }));
                setShowSuggestions(prev => ({ ...prev, [type]: true }));
            } catch (e) { console.error(e); }
        };

        const timerTo = setTimeout(() => fetchSuggestions(toCity, 'to'), 300);
        return () => clearTimeout(timerTo);
    }, [toCity]);

    const updatePassengers = (type, increment) => {
        setPassengers(prev => ({
            ...prev,
            [type]: Math.max(type === 'adults' ? 1 : 0, prev[type] + increment)
        }));
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setError(null);

        if (!fromCity || !toCity || !departDate) {
            setError('Please fill in required fields (From, To, Depart Date)');
            return;
        }

        setIsLoading(true);
        try {
            const searchData = {
                origin: fromCity.split('(')[1]?.replace(')', '') || fromCity.toUpperCase(),
                destination: toCity.split('(')[1]?.replace(')', '') || toCity.toUpperCase(),
                departureDate: departDate,
                returnDate: tripType === 'Round trip' ? returnDate : null,
                passengers: passengers.adults + passengers.children,
                travelClass: travelClass.toUpperCase().replace(' ', '_'),
                tripType: tripType.toLowerCase().replace(' ', '_')
            };

            const response = await fetch(`${API_BASE_URL}/api/flights/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(searchData),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Failed to fetch flights');
            }

            const data = await response.json();

            // NAVIGATE TO RESULTS PAGE
            navigate('/results', { state: { flights: data, searchParams: searchData } });

        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-2xl p-4 md:p-6 w-full max-w-[1200px] border border-gray-100 relative z-[1000]">
            {/* Tabs */}
            <div className="flex gap-2 mb-4 md:mb-6 border-b border-gray-100 pb-2 md:pb-4 overflow-x-auto no-scrollbar">
                {tabs.map(({ icon: Icon, label }, i) => (
                    <button
                        key={label}
                        onClick={() => setActiveTab(i)}
                        className={`flex items-center gap-2 px-4 md:px-6 py-2 rounded-full font-bold text-xs md:text-sm shadow-md transition-transform hover:scale-105 whitespace-nowrap ${activeTab === i
                            ? 'bg-brand-dark text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <Icon className="w-4 h-4" /> {label}
                    </button>
                ))}
            </div>

            {/* Form Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 md:gap-4 items-end">

                {/* Trip Type */}
                <div className="col-span-2 lg:col-span-2 space-y-1 relative" ref={tripTypeRef}>
                    <label className="text-xs font-bold text-gray-500 uppercase">Trip type</label>
                    <div
                        onClick={() => setIsTripTypeOpen(!isTripTypeOpen)}
                        className="w-full border border-gray-300 rounded-md py-2.5 md:py-3 px-3 md:px-4 text-gray-700 text-sm md:text-base font-medium flex justify-between items-center cursor-pointer hover:border-brand-red transition-colors bg-white relative z-10"
                    >
                        {tripType} <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isTripTypeOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {isTripTypeOpen && (
                        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-2xl z-[9999] w-full py-2 min-w-[150px]">
                            {tripTypes.map(t => (
                                <button
                                    key={t}
                                    onClick={() => { setTripType(t); setIsTripTypeOpen(false); }}
                                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 font-medium transition-colors text-gray-900 bg-white"
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* From */}
                <div className="col-span-2 lg:col-span-3 space-y-1 relative">
                    <label className="text-xs font-bold text-gray-500 uppercase">From</label>
                    <div className="relative group">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-red" />
                        <input
                            type="text"
                            placeholder="Departure city (e.g. DEL)"
                            value={fromCity}
                            onChange={(e) => setFromCity(e.target.value)}
                            onFocus={() => fromCity.length >= 2 && setShowSuggestions(prev => ({ ...prev, from: true }))}
                            className="w-full border border-gray-300 rounded-md py-2.5 md:py-3 pl-9 pr-4 text-gray-900 text-sm md:text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent bg-white"
                        />
                    </div>
                    {showSuggestions.from && suggestions.from.length > 0 && (
                        <div className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-md shadow-2xl z-[9999] py-1 mt-1">
                            {suggestions.from.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        setFromCity(`${s.city} (${s.code})`);
                                        setShowSuggestions(prev => ({ ...prev, from: false }));
                                    }}
                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 last:border-0"
                                >
                                    <Plane className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <div className="font-bold text-sm text-gray-900">{s.name}</div>
                                        <div className="text-xs text-brand-red font-bold">{s.city} - {s.code}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* To */}
                <div className="col-span-2 lg:col-span-3 space-y-1 relative">
                    <label className="text-xs font-bold text-gray-500 uppercase">To</label>
                    <div className="relative group">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-red" />
                        <input
                            type="text"
                            placeholder="Where can we take you? (e.g. BOM)"
                            value={toCity}
                            onChange={(e) => setToCity(e.target.value)}
                            onFocus={() => toCity.length >= 2 && setShowSuggestions(prev => ({ ...prev, to: true }))}
                            className="w-full border border-gray-300 rounded-md py-2.5 md:py-3 pl-9 pr-4 text-gray-900 text-sm md:text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent bg-white"
                        />
                    </div>
                    {showSuggestions.to && suggestions.to.length > 0 && (
                        <div className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-md shadow-2xl z-[9999] py-1 mt-1">
                            {suggestions.to.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => {
                                        setToCity(`${s.city} (${s.code})`);
                                        setShowSuggestions(prev => ({ ...prev, to: false }));
                                    }}
                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 last:border-0"
                                >
                                    <Plane className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <div className="font-bold text-sm text-gray-900">{s.name}</div>
                                        <div className="text-xs text-brand-red font-bold">{s.city} - {s.code}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Dates */}
                <div className="col-span-2 lg:col-span-4 grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Depart</label>
                        <div className="relative group">
                            <input
                                type="date"
                                min={TODAY_DATE}
                                value={departDate}
                                onChange={(e) => setDepartDate(e.target.value)}
                                className="w-full border border-gray-300 rounded-md py-2.2 md:py-2.5 px-3 md:px-4 text-gray-900 text-sm md:text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-red cursor-text bg-white"
                            />
                        </div>
                    </div>
                    <div className={`space-y-1 ${tripType === 'One way' ? 'opacity-30 pointer-events-none' : ''}`}>
                        <label className="text-xs font-bold text-gray-500 uppercase">Return</label>
                        <div className="relative group">
                            <input
                                type="date"
                                disabled={tripType === 'One way'}
                                min={departDate || TODAY_DATE}
                                value={returnDate}
                                onChange={(e) => setReturnDate(e.target.value)}
                                className="w-full border border-gray-300 rounded-md py-2.2 md:py-2.5 px-3 md:px-4 text-gray-900 text-sm md:text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-red cursor-text bg-white"
                            />
                        </div>
                    </div>
                </div>

                {/* Class */}
                <div className="col-span-1 lg:col-span-3 space-y-1 relative" ref={classRef}>
                    <label className="text-xs font-bold text-gray-500 uppercase">Travel class</label>
                    <div
                        onClick={() => setIsClassOpen(!isClassOpen)}
                        className="w-full border border-gray-300 rounded-md py-2.5 md:py-3 px-3 md:px-4 text-gray-700 text-sm md:text-base font-medium flex justify-between items-center cursor-pointer hover:border-brand-red transition-colors truncate bg-white relative z-10"
                    >
                        <span className="truncate">{travelClass}</span> <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${isClassOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {isClassOpen && (
                        <div className="fixed lg:absolute top-[auto] bottom-[auto] lg:top-full left-[auto] mt-1 bg-white border border-gray-200 rounded-md shadow-2xl z-[9999] w-[calc(100%-2rem)] lg:w-full py-2 max-w-[300px] lg:max-w-none">
                            {travelClasses.map(c => (
                                <button
                                    key={c}
                                    onClick={() => { setTravelClass(c); setIsClassOpen(false); }}
                                    className="w-full text-left px-4 py-3 text-sm hover:bg-gray-100 font-bold transition-colors text-gray-900 bg-white block"
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Passengers */}
                <div className="col-span-1 lg:col-span-3 space-y-1 relative" ref={passRef}>
                    <label className="text-xs font-bold text-gray-500 uppercase">Passengers</label>
                    <div
                        onClick={() => setIsPassengersOpen(!isPassengersOpen)}
                        className="w-full border border-gray-300 rounded-md py-2.5 md:py-3 px-3 md:px-4 text-gray-700 text-sm md:text-base font-medium flex justify-between items-center cursor-pointer hover:border-brand-red transition-colors bg-white relative z-10"
                    >
                        {totalPassengers} {totalPassengers > 1 ? 'Passengers' : 'Passenger'} <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isPassengersOpen ? 'rotate-180' : ''}`} />
                    </div>
                    {isPassengersOpen && (
                        <div className="fixed lg:absolute bottom-[auto] lg:top-full left-[auto] mt-1 bg-white border border-gray-200 rounded-md shadow-2xl z-[9999] w-[calc(100%-2rem)] lg:w-[280px] p-5 space-y-4 max-w-[300px]">
                            <div className="flex justify-between items-center text-gray-900">
                                <div>
                                    <div className="text-sm font-bold">Adults</div>
                                    <div className="text-[10px] text-gray-400">12+ years</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => updatePassengers('adults', -1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 font-bold">-</button>
                                    <span className="w-4 text-center text-sm font-bold">{passengers.adults}</span>
                                    <button onClick={() => updatePassengers('adults', 1)} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 font-bold">+</button>
                                </div>
                            </div>
                            <div className="flex justify-between items-center text-gray-900">
                                <div>
                                    <div className="text-sm font-bold">Children</div>
                                    <div className="text-[10px] text-gray-400">2-11 years</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => updatePassengers('children', -1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 font-bold">-</button>
                                    <span className="w-4 text-center text-sm font-bold">{passengers.children}</span>
                                    <button onClick={() => updatePassengers('children', 1)} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 font-bold">+</button>
                                </div>
                            </div>
                            <div className="flex justify-between items-center text-gray-900">
                                <div>
                                    <div className="text-sm font-bold">Infants</div>
                                    <div className="text-[10px] text-gray-400">Under 2 years</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button onClick={() => updatePassengers('infants', -1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 font-bold">-</button>
                                    <span className="w-4 text-center text-sm font-bold">{passengers.infants}</span>
                                    <button onClick={() => updatePassengers('infants', 1)} className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 font-bold">+</button>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsPassengersOpen(false)}
                                className="w-full bg-brand-dark text-white font-bold py-3 rounded-lg text-sm mt-2"
                            >
                                Apply
                            </button>
                        </div>
                    )}
                </div>

                {/* Button */}
                <div className="col-span-2 lg:col-span-6 flex flex-col justify-end items-end h-full mt-2 md:mt-0">
                    {error && <p className="text-red-500 text-xs mb-2 font-bold">{error}</p>}
                    <button
                        onClick={handleSearch}
                        disabled={isLoading}
                        className={`bg-brand-dark text-white hover:bg-brand-red transition-colors px-8 py-3 rounded-md font-bold text-base md:text-lg shadow-lg w-full lg:w-auto flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? (
                            <>
                                <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
                                Searching...
                            </>
                        ) : (
                            'Find flights'
                        )}
                    </button>
                </div>
            </div>

            {/* Footer Links */}
            <div className="mt-8 flex flex-wrap gap-6 text-sm items-center border-t border-gray-100 pt-6">
                <a href="#" className="text-brand-red hover:underline font-bold underline-offset-4 decoration-2">Find your next adventure</a>
                <a href="#" className="text-brand-red hover:underline font-bold underline-offset-4 decoration-2">Book using a voucher</a>
            </div>
        </div>
    );
}
