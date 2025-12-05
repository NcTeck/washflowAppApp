// App.js
import React, { useState } from "react";
import DashboardScreen from "./screens/DashboardScreen";

export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState("dashboard");

  return (
    <DashboardScreen
      user={user}
      setUser={setUser}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
    />
  );
}
