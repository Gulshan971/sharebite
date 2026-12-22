import React from "react";
import { Bell, Menu, LogOut } from "lucide-react";
export default function Topbar({ title, setMobileMenu, notify, user, apiStatus, onLogout }) {
  const initials = (user?.organization_name || "SB").split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase();
  return <header className="topbar"><button className="icon-btn menu-trigger" onClick={() => setMobileMenu(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{title}</strong></div><div className="top-actions"><div className="demo-switch"><span className="live-dot"/> {apiStatus} · {user.role.toUpperCase()}</div><button className="icon-btn notification-btn" onClick={() => notify("You're all caught up!")}><Bell size={19}/></button><div className="top-avatar">{initials}</div><button className="icon-btn top-logout" title="Log out" onClick={onLogout}><LogOut size={16}/></button></div></header>;
}
