import { Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import Planets from "./pages/Planets";
import Encyclopedie from "./pages/Encyclopedie";
import Progression from "./pages/Progression";
import Blueprints from "./pages/Blueprints";
import ItemDetail from "./pages/ItemDetail";
import Achievements from "./pages/Achievements";
import Login from "./pages/Login";

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/planetes" element={<Planets />} />
          <Route path="/encyclopedie" element={<Encyclopedie />} />
          <Route path="/progression" element={<Progression />} />
          <Route path="/plans" element={<Blueprints />} />
          <Route path="/objet/:id" element={<ItemDetail />} />
          <Route path="/succes" element={<Achievements />} />
          <Route path="/connexion" element={<Login />} />
        </Routes>
      </main>
    </>
  );
}