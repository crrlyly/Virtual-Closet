import {
  BrowserRouter as Router,
  Routes,
  Route,
  // Navigate,
} from "react-router-dom";
import Closet from "./pages/home/Closet";

function App() {
  return (
    <Router>
      <div>
        <Routes>
          {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}
          <Route path="/" element={<Closet />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
