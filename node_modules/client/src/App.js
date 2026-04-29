import { jsx as _jsx } from "react/jsx-runtime";
import { ControlPanel } from "./pages/ControlPanel";
import { Overlay } from "./pages/Overlay";
function App() {
    const isOverlay = window.location.pathname.includes("overlay");
    return isOverlay ? _jsx(Overlay, {}) : _jsx(ControlPanel, {});
}
export default App;
