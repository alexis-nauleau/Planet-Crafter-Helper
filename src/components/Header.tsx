import { NavLink } from "react-router-dom";
import "./Header.css";

export default function Header() {
    return (
        <header className="header">
            <NavLink to="/" className="header__logo">
                Planet Crafter <span>Guide</span>
            </NavLink>
            <nav className="header__nav">
                <NavLink to="/" end>Accueil</NavLink>
                <NavLink to="/planetes">Planètes</NavLink>
                <NavLink to="/encyclopedie">Encyclopédie</NavLink>
                <NavLink to="/progression">Progression</NavLink>
                <NavLink to="/succes">Succès</NavLink>
                <NavLink to="/plans">Plans</NavLink>
            </nav>
        </header>
    );
}