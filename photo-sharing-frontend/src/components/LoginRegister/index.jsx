import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../../lib/fetchModelData";

const EMPTY_REGISTER = {
  login_name: "",
  password: "",
  confirm_password: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ onLogin }) {
  const navigate = useNavigate();

  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [reg, setReg] = useState(EMPTY_REGISTER);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!loginName.trim() || !loginPassword) {
      setLoginError("Login name and password are required!");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/admin/login`, {
        login_name: loginName,
        password: loginPassword,
      });
      onLogin(res.data);
      navigate(`/users/${res.data._id}`);
    } catch (error) {
      setLoginError(error.response?.data || "Login failed!");
    }
  };

  const handleRegChange = (e) => {
    setReg({ ...reg, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (!reg.login_name.trim() || !reg.password.trim() || !reg.first_name.trim() || !reg.last_name.trim()) {
      setRegError("Login name, password, first name and last name are required!");
      return;
    }
    if (reg.password !== reg.confirm_password) {
      setRegError("Passwords do not match!");
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/user`, {
        login_name: reg.login_name,
        password: reg.password,
        first_name: reg.first_name,
        last_name: reg.last_name,
        location: reg.location,
        description: reg.description,
        occupation: reg.occupation,
      });
      setRegSuccess("Registered successfully! You can now login.");
      setReg(EMPTY_REGISTER);
    } catch (error) {
      setRegError(error.response?.data || "Registration failed!");
    }
  };

  return (
    <div style={{ padding: 10 }}>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <div>
          <label>Login Name:</label><br />
          <input value={loginName} onChange={(e) => setLoginName(e.target.value)} />
        </div>
        <div>
          <label>Password:</label><br />
          <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
        </div>
        <br />
        <button type="submit">Login</button>
        {loginError && <p style={{ color: "red" }}>{loginError}</p>}
      </form>

      <hr style={{ margin: "24px 0" }} />

      <h2>Register</h2>
      <form onSubmit={handleRegister}>
        {[
          { name: "login_name", label: "Login Name", type: "text" },
          { name: "password", label: "Password", type: "password" },
          { name: "confirm_password", label: "Confirm Password", type: "password" },
          { name: "first_name", label: "First Name", type: "text" },
          { name: "last_name", label: "Last Name", type: "text" },
          { name: "location", label: "Location", type: "text" },
          { name: "description", label: "Description", type: "text" },
          { name: "occupation", label: "Occupation", type: "text" },
        ].map((field) => (
          <div key={field.name}>
            <label>{field.label}:</label><br />
            <input
              type={field.type}
              name={field.name}
              value={reg[field.name]}
              onChange={handleRegChange}
            />
          </div>
        ))}
        <br />
        <button type="submit">Register Me</button>
        {regError && <p style={{ color: "red" }}>{regError}</p>}
        {regSuccess && <p style={{ color: "green" }}>{regSuccess}</p>}
      </form>
    </div>
  );
}

export default LoginRegister;
