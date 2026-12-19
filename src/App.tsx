import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import EditProfile from "./Pages/EditProfile";
import BookForm from "./Pages/BookForm";
import AdminRoute from "./components/AdminRoute";
import Admin from "./Pages/Admin";
import "./App.css";
import MyAds from "./Pages/MyAds";
import Requests from "./Pages/Requests";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route path="/zahtevi" element={<Requests />} />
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
