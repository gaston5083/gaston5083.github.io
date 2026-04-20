import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, setToken, LOGO_URL } from "../lib/api";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { Lock, ArrowLeft } from "lucide-react";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      setToken(data.access_token);
      toast.success("Bienvenido");
      navigate("/admin");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Credenciales inválidas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden grid-bg">
      <div className="absolute -top-40 -left-40 w-[400px] h-[400px] rounded-full bg-[#06B6D4] opacity-10 blur-[100px]" />
      <div className="absolute -bottom-40 -right-40 w-[400px] h-[400px] rounded-full bg-[#FACC15] opacity-10 blur-[100px]" />

      <div className="relative max-w-md mx-auto px-6 py-20">
        <button
          onClick={() => navigate("/")}
          className="mb-8 inline-flex items-center gap-2 text-[#A1A1AA] hover:text-[#06B6D4] font-mono-tech text-xs"
          data-testid="back-home-btn"
        >
          <ArrowLeft className="w-4 h-4" /> VOLVER A LA TIENDA
        </button>

        <div className="industrial-card p-8">
          <div className="flex items-center gap-3 mb-6">
            <img src={LOGO_URL} alt="logo" className="h-12 w-12 object-cover" />
            <div>
              <div className="font-heading font-black uppercase text-white text-xl">Admin</div>
              <div className="font-mono-tech text-[10px] text-[#A1A1AA]">ACCESO RESTRINGIDO</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="admin-login-form">
            <div>
              <Label htmlFor="email" className="font-mono-tech text-[10px] text-[#A1A1AA]">EMAIL</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1"
                data-testid="admin-email-input"
              />
            </div>
            <div>
              <Label htmlFor="password" className="font-mono-tech text-[10px] text-[#A1A1AA]">CONTRASEÑA</Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1"
                data-testid="admin-password-input"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full gap-2 disabled:opacity-60" data-testid="admin-login-btn">
              <Lock className="w-4 h-4" /> {loading ? "INGRESANDO..." : "INGRESAR"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
