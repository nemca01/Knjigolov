import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import EditProfile from "./Pages/EditProfile";
import BookForm from "./Pages/BookForm";
import "./App.css";
import MyAds from "./Pages/MyAds";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/novi-oglas" element={<BookForm />} />
          <Route path="/moji-oglasi" element={<MyAds />} />
          <Route path="/uredi-oglas/:id" element={<BookForm />} />
          <Route path="/uredi-profil" element={<EditProfile />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
