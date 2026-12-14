import React, { useEffect, useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";

import "./App.css";
import { setUnauthorizedHandler } from "./lib/fetchModelData";
import LoginRegister from "./components/LoginRegister";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";

function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [photoRefresh, setPhotoRefresh] = useState(0);

  const handleSetUser = (newUser) => {
    if (newUser) {
      sessionStorage.setItem("user", JSON.stringify(newUser));
    } else {
      sessionStorage.removeItem("user");
    }
    setUser(newUser);
  };

  useEffect(() => {
    setUnauthorizedHandler(() => handleSetUser(null));
  }, []);

  const requireLogin = (element) => (user ? element : <Navigate to="/login" replace />);

  return (
    <Router>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar
            user={user}
            setUser={handleSetUser}
            onPhotoUploaded={() => setPhotoRefresh((n) => n + 1)}
          />
        </Grid>

        <div className="main-topbar-buffer" />

        <Grid item sm={3}>
          <Paper className="main-grid-item">
            <UserList user={user} />
          </Paper>
        </Grid>

        <Grid item sm={9}>
          <Paper className="main-grid-item">
            <Routes>
              <Route
                path="/login"
                element={
                  user ? (
                    <Navigate to={`/users/${user._id}`} replace />
                  ) : (
                    <LoginRegister onLogin={handleSetUser} />
                  )
                }
              />
              <Route path="/users" element={requireLogin(<UserList user={user} />)} />
              <Route path="/users/:userId" element={requireLogin(<UserDetail />)} />
              <Route
                path="/photos/:userId"
                element={requireLogin(<UserPhotos photoRefresh={photoRefresh} />)}
              />
              <Route
                path="*"
                element={<Navigate to={user ? `/users/${user._id}` : "/login"} replace />}
              />
            </Routes>
          </Paper>
        </Grid>
      </Grid>
    </Router>
  );
}

export default App;
