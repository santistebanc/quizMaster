import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { RoomPage } from "./pages/RoomPage";
import { LoadingScreen } from "./components/LoadingScreen";
import { PageLayout } from "./components/PageLayout";
import "./App.css";

function App() {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => setFontsReady(true));
    });
  }, []);

  if (!fontsReady) {
    return (
      <PageLayout>
        <LoadingScreen ariaLabel="Loading" />
      </PageLayout>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/:roomId" element={<RoomPage />} />
    </Routes>
  );
}

export default App;
