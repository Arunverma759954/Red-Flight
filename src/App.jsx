import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Deals from './components/Deals';
import Destinations from './components/Destinations';
import Inspiration from './components/Inspiration';
import TrustPilot from './components/TrustPilot';
import Footer from './components/Footer';
import FlightResults from './components/FlightResults';

function Home() {
    return (
        <main>
            <Hero />
            <Deals />
            <Destinations />
            <Inspiration />
            <TrustPilot />
        </main>
    );
}

export default function App() {
    return (
        <Router>
            <div className="bg-white text-[#171717] font-sans antialiased">
                <Header />
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/results" element={<FlightResults />} />
                </Routes>
                <Footer />
            </div>
        </Router>
    );
}
