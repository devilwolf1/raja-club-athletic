import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedShell from "./components/ProtectedShell";
import MatchDetails from "./pages/MatchDetails";
import Dashboard from "./components/Dashboard";
import Login from "./pages/Login";
import Landing from "./pages/Landing";

import Players from "./pages/Players";
import Matches from "./pages/Matches";
import Transfers from "./pages/Transfers";
import StaffCommand from "./pages/StaffCommand";
import PresidentDesk from "./pages/PresidentDesk";
import PlayerProfile from "./pages/PlayerProfile";
import EditPlayer from "./pages/EditPlayer";
import AddPlayer from "./pages/AddPlayer";
import NotFound from "./pages/NotFound";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/welcome" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/staff" element={<StaffCommand />} />
          <Route path="/president" element={<PresidentDesk />} />
          <Route path="/club" element={<Navigate to="/staff" replace />} />
          <Route path="/matches/:id" element={<MatchDetails />} />
          <Route path="/players/new" element={<AddPlayer />} />
          <Route path="/players/edit/:id" element={<EditPlayer />} />
          <Route path="/players/:id" element={<PlayerProfile />} />
          <Route path="/players" element={<Players />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/transfers" element={<Transfers />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
