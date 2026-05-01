import { useNavigate } from "react-router-dom";

function BackHomeButton() {
  const navigate = useNavigate();

  return (
    <button className="back-home-btn" onClick={() => navigate("/")}>
      Accueil
    </button>
  );
}

export default BackHomeButton;