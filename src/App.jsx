import Landing from "./components/Landing";
import Photobooth from "./components/Photobooth";
import { ThemeProvider } from "./components/ThemeContext";
import UpdateBanner from "./components/UpdateBanner";
import { useState } from "react";

export default function App() {
  const [showBooth, setShowBooth] = useState(false);

  return (
    <ThemeProvider>
      <UpdateBanner />
      {showBooth ? (
        <Photobooth onBack={() => setShowBooth(false)} />
      ) : (
        <Landing onStart={() => setShowBooth(true)} />
      )}
    </ThemeProvider>
  );
}
