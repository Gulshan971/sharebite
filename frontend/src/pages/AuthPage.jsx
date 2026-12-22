import React, { useState } from "react";
import { ArrowRight, HeartHandshake, Leaf, LockKeyhole, Mail, Store, UserRound, MapPin, Phone, Building2, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("donor");
  const [form, setForm] = useState({ full_name: "", email: "", password: "", organization_name: "", phone: "", location: "", registration_number: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));
  const submit = async (event) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const payload = mode === "register" ? { ...form, role } : { email: form.email, password: form.password };
      await authenticate(mode, payload);
    } catch (err) { setError(err.message || "Unable to authenticate. Please try again."); }
    finally { setBusy(false); }
  };
  return <main className="auth-screen">
    <section className="auth-story"><div className="auth-brand"><div className="brand-mark"><Leaf size={23}/></div><div><div className="brand-name">sharebite<span>.</span></div><div className="brand-tag">FOOD RESCUE NETWORK</div></div></div>
      <div className="auth-story-copy"><span className="auth-eyebrow"><HeartHandshake size={15}/> FOOD CONNECTS US</span><h1>Good food deserves<br/><em>a second chance.</em></h1><p>Connect surplus food with communities that need it. Join a growing network of donors and NGO partners making every meal matter.</p><div className="auth-story-points"><span><ShieldCheck size={17}/> Role-based secure access</span><span><HeartHandshake size={17}/> Donor and NGO workspaces</span></div></div>
      <div className="auth-story-foot">ShareBite · Every Meal Matters. Every Bite Counts.</div>
    </section>
    <section className="auth-form-side"><form className="auth-card" onSubmit={submit}>
      <div className="auth-mobile-brand"><Leaf size={20}/> sharebite<span>.</span></div>
      <div className="auth-tabs"><button type="button" className={mode === "login" ? "selected" : ""} onClick={() => {setMode("login");setError("");}}>Log in</button><button type="button" className={mode === "register" ? "selected" : ""} onClick={() => {setMode("register");setError("");}}>Create account</button></div>
      <div className="auth-heading"><span className="auth-eyebrow">{mode === "login" ? "WELCOME BACK" : "JOIN THE FOOD RESCUE NETWORK"}</span><h2>{mode === "login" ? "Sign in to ShareBite" : "Create your account"}</h2><p>{mode === "login" ? "Use your registered email and password to continue." : "Choose your account type to get the right workspace."}</p></div>
      {mode === "register" && <>
        <div className="auth-role-picker"><button type="button" className={role === "donor" ? "active" : ""} onClick={() => setRole("donor")}><Store size={18}/><b>Food donor</b><small>Restaurant, hotel, hostel</small></button><button type="button" className={role === "ngo" ? "active" : ""} onClick={() => setRole("ngo")}><HeartHandshake size={18}/><b>NGO partner</b><small>Collect and distribute food</small></button></div>
        <label className="auth-label">Contact person<input required minLength="2" value={form.full_name} onChange={e=>update("full_name",e.target.value)} placeholder="Your full name"/><UserRound size={16}/></label>
        <label className="auth-label">{role === "ngo" ? "NGO / organization name" : "Business / donor name"}<input required minLength="2" value={form.organization_name} onChange={e=>update("organization_name",e.target.value)} placeholder={role === "ngo" ? "e.g. Hope Foundation" : "e.g. GreenFork Cafe"}/><Building2 size={16}/></label>
        <div className="auth-two"><label className="auth-label">Phone<input value={form.phone} onChange={e=>update("phone",e.target.value)} placeholder="Contact number"/><Phone size={16}/></label><label className="auth-label">City / service area<input value={form.location} onChange={e=>update("location",e.target.value)} placeholder="e.g. Lucknow"/><MapPin size={16}/></label></div>
        {role === "ngo" && <label className="auth-label">NGO registration number <span className="auth-optional">Optional for demo</span><input value={form.registration_number} onChange={e=>update("registration_number",e.target.value)} placeholder="Registration ID"/><ShieldCheck size={16}/></label>}
      </>}
      <label className="auth-label">Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>update("email",e.target.value)} placeholder="you@example.com"/><Mail size={16}/></label>
      <label className="auth-label">Password<input required type="password" minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={e=>update("password",e.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}/><LockKeyhole size={16}/></label>
      {error && <div className="auth-error">{error}</div>}
      <button className="auth-submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={17}/></button>
      <p className="auth-switch">{mode === "login" ? "New to ShareBite?" : "Already have an account?"} <button type="button" onClick={() => {setMode(mode === "login" ? "register" : "login");setError("");}}>{mode === "login" ? "Create an account" : "Log in"}</button></p>
      <p className="auth-legal">By continuing, you agree to use ShareBite responsibly and provide accurate food and organization information.</p>
    </form></section>
  </main>;
}
