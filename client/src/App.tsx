import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { UserProvider } from "./context/UserProvider";
import Closet from "./pages/home/Closet";
import Signup from "./pages/Signup";
import Login from "./pages/Login";

function App() {
  return (
    <UserProvider>
      <Router>
        <div>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/closet" element={<Closet />} />
          </Routes>
        </div>
      </Router>
    </UserProvider>
  );
}

export default App;
