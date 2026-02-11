import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { RoomPage } from "./pages/RoomPage";
import { LoadingScreen } from "./components/LoadingScreen";
import "./App.css";

function App() {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => {
      // Wait for the browser to apply fonts to layout before showing content,
      // avoiding a flash of fallback typography on room refresh.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setFontsReady(true));
      });
    });
  }, []);

  if (!fontsReady) {
    return <LoadingScreen ariaLabel="Loading" />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/:roomId" element={<RoomPage />} />
    </Routes>
  );
}

export default App;
