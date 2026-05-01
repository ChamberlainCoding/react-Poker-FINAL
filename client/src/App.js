import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";


import Home from "./views/Accueil_3";
import Rules from "./views/Regles";
import HandRanks from "./views/Placements";
import Quiz from "./views/Quiz";
import BotPage from "./views/PartieOrdinateur";

function Layout() {
  const location = useLocation();
  const isGamePage = ["/bot", "/player"].includes(location.pathname);

  return (
    <div className={isGamePage ? "game-bg" : "default-bg"}>
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/regles" element={<Rules />} />
          <Route path="/placements" element={<HandRanks />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/bot" element={<BotPage mode="bot" />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;