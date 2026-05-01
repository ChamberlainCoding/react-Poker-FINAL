import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-links">
        <Link to="/">Accueil</Link>
        <Link to="/regles">Règles</Link>
        <Link to="/placements">Valeur des mains</Link>
        <Link to="/quiz">Quiz</Link>
        <Link to="/bot">Partie</Link>
      </div>

      <p className="footer-copy">
        © 2026 Poker Académie
      </p>
    </footer>
  );
}



export default Footer;