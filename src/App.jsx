

import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Analytics from './components/Analytics';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';

import Projects from './components/Projects';
import Contact from './components/Contact';
import WhatsApp from './components/WhatsApp';
import Reviews, { HomeReviews } from './pages/Reviews';
import GraphicPortfolio from './pages/GraphicPortfolio';

function Home() {
  return (
    <>
      <Hero />
      <About />
      <Projects />
      <HomeReviews />
      <Contact />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white">
        <Navbar />

        <Routes>
          <Route path="/recensioni" element={<Reviews />} />
          <Route path="/" element={<Home />} />
          <Route
            path="/graphic-design"
            element={<GraphicPortfolio />}
          />
        </Routes>
        <WhatsApp />
        <Analytics />
      </div>
    </BrowserRouter>
  );
}

export default App;
