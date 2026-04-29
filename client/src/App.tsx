import { ControlPanel } from "./pages/ControlPanel";
import { Overlay } from "./pages/Overlay";

function App() {
  const isOverlay = window.location.pathname.includes("overlay");
  return isOverlay ? <Overlay /> : <ControlPanel />;
}

export default App;
