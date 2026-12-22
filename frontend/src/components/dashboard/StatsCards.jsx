import React from "react";
import { ArrowUpRight, Heart, Package, TrendingUp, Users, Utensils } from "lucide-react";
export default function StatsCards({ donations }) {
  const available = donations.filter(d => d.status === "Verified").length;
  const claimed = donations.filter(d => ["Claimed", "Collected"].includes(d.status)).length;
  const meals = donations.filter(d => ["Claimed", "Collected"].includes(d.status)).reduce((n,d)=>n+d.quantity,0);
  const cards = [
    ["Verified donations", available, <Package size={18}/>, "green", "Approved for claiming"],
    ["Awaiting review", donations.filter(d=>d.status==="Pending NGO Review").length, <Users size={18}/>, "orange", "NGO review required"],
    ["Claimed / collected", claimed, <Heart size={18}/>, "purple", "Donation commitments"],
    ["Quantity in claimed lots", meals, <Utensils size={18}/>, "blue", "Sum of claimed quantities"],
  ];
  return <section className="stats-grid">{cards.map(([label,value,icon,color,foot])=><div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><div className={`stat-icon ${color}`}>{icon}</div></div><div className="stat-number">{Number(value).toLocaleString()}</div><div className="stat-foot"><TrendingUp size={14}/> <span>{foot}</span></div></div>)}</section>;
}
