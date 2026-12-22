import React from "react";
import { Heart, Leaf, Search, ShieldCheck, X, LogOut, HandHeart, Store, BookOpen } from "lucide-react";
export default function Sidebar({ role, user, page, setPage, mobileMenu, setMobileMenu, claimedCount, notify, onLogout }) {
  const nav = role === "ngo" ? [
    { id: "discover", label: "Discover food", icon: Search },
    { id: "claimed", label: "My claimed food", icon: Heart },
    { id: "verification", label: "Food verification", icon: ShieldCheck },
  ] : [{ id: "my-donations", label: "My donations", icon: Heart }];
  const initials = (user?.organization_name || "SB").split(/\\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase();
  return <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
    <div className="brand"><div className="brand-mark"><Leaf size={23} strokeWidth={2.6}/></div><div><div className="brand-name">sharebite<span>.</span></div><div className="brand-tag">FOOD RESCUE NETWORK</div></div><button className="icon-btn mobile-close" onClick={() => setMobileMenu(false)}><X size={18}/></button></div>
    <div className="workspace-label">YOUR WORKSPACE</div>
    <div className="account-switch"><div className="role-avatar">{role === "ngo" ? <HandHeart size={17}/> : <Store size={17}/>}</div><div className="role-text"><strong>{user.organization_name}</strong><small>{role === "ngo" ? "NGO partner account" : "Food donor account"}</small></div></div>
    <div className="nav-label">MENU</div><nav>{nav.map(item => <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => {setPage(item.id);setMobileMenu(false);}}><item.icon size={18}/><span>{item.label}</span>{item.id === "claimed" && claimedCount > 0 && <b className="nav-count">{claimedCount}</b>}</button>)}
      <button className={`nav-item ${page === "story" ? "active" : ""}`} onClick={() => {setPage("story");setMobileMenu(false);}}><BookOpen size={18}/><span>The Last Plate</span><span className="story-nav-dot"/></button>
    </nav>
    <div className="sidebar-bottom"><div className="impact-mini"><div className="impact-mini-icon"><Heart size={16}/></div><strong>Small actions, big impact.</strong><p>Every rescued meal brings us closer to a zero-waste community.</p><div className="mini-progress"><span/></div><small>Community food rescue network</small></div><button className="nav-item help-item" onClick={() => notify("Demo support: hello@sharebite.org")}><ShieldCheck size={18}/><span>Help & support</span></button><div className="profile-row"><div className="profile-avatar">{initials}</div><div><strong>{user.full_name}</strong><small>{user.email}</small></div><button className="icon-btn logout-icon" title="Log out" onClick={onLogout}><LogOut size={16}/></button></div></div>
  </aside>;
}
