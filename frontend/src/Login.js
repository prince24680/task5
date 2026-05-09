import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";


function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");

    } catch (err) {
  console.log(err.response?.data);   // 👈 see error in console
  alert(err.response?.data?.message || "Login failed");
}
    
  };

return (
  <div className="login-container">
    <div className="login-box">
      <h2>Login</h2>

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>
      

{/* Error message */}
{error && <p style={{ color: "red" }}>{error}</p>}

{/* 👇 Register link */}
<p style={{ marginTop: "10px", textAlign: "center" }}>
  Don't have an account?{" "}
  <span
    onClick={() => navigate("/register")}
    style={{
      color: "blue",
      cursor: "pointer",
      fontWeight: "bold",
      display: "inline-block"   // 👈 prevents weird break
    }}
  >
    Register here
  </span>
</p>

      {/* 👇 SHOW ERROR */}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* 👇 SHOW REGISTER BUTTON ONLY IF USER NOT FOUND */}
      {error === "User not found" && (
        <button
          style={{ marginTop: "10px", background: "blue" }}
          onClick={() => navigate("/register")}
        >
          Go to Register
        </button>
      )}
    </div>
  </div>
);
}

export default Login;