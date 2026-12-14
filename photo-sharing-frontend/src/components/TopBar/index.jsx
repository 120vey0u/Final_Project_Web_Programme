import React, { useEffect, useRef, useState } from "react";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

import "./styles.css";
import fetchModel, { API_BASE_URL } from "../../lib/fetchModelData";

function TopBar({ user, setUser, onPhotoUploaded }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [, type, id] = pathname.split("/");
  const [viewedUser, setViewedUser] = useState(null);

  useEffect(() => {
    if (!user || !id || (type !== "users" && type !== "photos")) {
      setViewedUser(null);
      return;
    }
    const loadViewedUser = async () => {
      try {
        const data = await fetchModel(`/user/${id}`);
        setViewedUser(data);
      } catch (error) {
        setViewedUser(null);
      }
    };
    loadViewedUser();
  }, [user, type, id]);

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE_URL}/admin/logout`);
    } catch (error) {
      console.error("Logout error:", error);
    }
    setUser(null);
    navigate("/login");
  };

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post(`${API_BASE_URL}/photos/new`, formData);
      e.target.value = "";
      onPhotoUploaded();
      navigate(`/photos/${user._id}`);
    } catch (error) {
      alert("Failed to upload photo!");
    }
  };

  let contextText = "";
  if (user && viewedUser) {
    const fullName = `${viewedUser.first_name} ${viewedUser.last_name}`;
    contextText = type === "photos" ? `Photos of ${fullName}` : fullName;
  }

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h6" color="inherit">
          {user ? `Duong - Hi ${user.first_name}` : "Duong"}
        </Typography>

        <Typography variant="h6" color="inherit">
          {contextText}
        </Typography>

        <div>
          {user ? (
            <>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleUploadPhoto}
                style={{ display: "none" }}
              />
              <Button color="inherit" onClick={() => fileInputRef.current?.click()}>
                Add Photo
              </Button>
              <Button color="inherit" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Typography variant="h6" color="inherit">
              Please Login
            </Typography>
          )}
        </div>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
