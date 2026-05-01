import fullTitle from "../styles/fullTitle.png";


function Navbar() {
  return (
    <nav className="navbar">

      <div className="nav-card">
        <img src={fullTitle} class="titleImage"/>
      </div>

    </nav>
  );
}



export default Navbar;