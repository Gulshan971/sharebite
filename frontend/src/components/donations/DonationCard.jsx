import React from "react";
import { Check, CheckCircle2, Clock3, Heart, MapPin, Package, ShieldCheck } from "lucide-react";
import useFoodPhoto from "../../hooks/useFoodPhoto";
const statusClass = (s) => s.toLowerCase().replaceAll(" ", "-");
export default function DonationCard({ donation:d, role, onClaim, onCollected, onReview }) {
  const photo = useFoodPhoto(d.photo_url);
  const status = d.status;
  const cooked = new Date(d.cooked_at).toLocaleString();
  return <article className="donation-card">
    <div className={`food-art ${d.category === "Bakery" ? "peach" : d.category === "Fruits & vegetables" ? "pink" : "mint"}`}>{photo ? <img src={photo} alt={`Donated ${d.name}`} className="food-thumb"/> : <span>{d.category === "Bakery" ? "🥐" : d.category === "Fruits & vegetables" ? "🍎" : "🍱"}</span>}<small>{d.category}</small></div>
    <div className="donation-info"><div className="donation-title-row"><h3>{d.name}</h3><span className={`urgency ${statusClass(status)}`}>{status === "Verified" ? <ShieldCheck size={12}/> : status === "Pending NGO Review" ? <Clock3 size={12}/> : null}{status}</span></div>
      <div className="donor-line"><span className="donor-avatar">{d.donor.slice(0,1)}</span>{d.donor}<span className="dot-sep">·</span>{d.quantity} {d.unit}</div>
      <p className="description">{d.description || "Food donation submitted for community redistribution."}</p>
      <div className="meta-row"><span><Package size={14}/><b>{d.quantity} {d.unit}</b></span><span><MapPin size={14}/>{d.location}</span><span><Clock3 size={14}/>Collect by {new Date(d.collect_before).toLocaleString()}</span></div>
      <div className="safety-meta"><span><ShieldCheck size={13}/> Cooked: {cooked}</span><span>{d.storage_condition} · {d.storage_temperature}°C</span></div>
      {d.verification_note && status !== "Verified" && <small className="verification-note">{d.verification_note}</small>}
    </div>
    <div className="donation-action">{role === "ngo" && status === "Pending NGO Review" && <button className="claim-btn" onClick={()=>onReview(d)}><ShieldCheck size={15}/> Review food</button>}
      {role === "ngo" && status === "Verified" && <button className="claim-btn" onClick={()=>onClaim(d.id)}><Heart size={15}/> Claim food</button>}
      {role === "donor" && status === "Claimed" && <button className="complete-btn" onClick={()=>onCollected(d.id)}>Mark collected</button>}
      {status === "Claimed" && <span className="claimed-label">Claimed by {d.claimed_by}</span>}
      {status === "Collected" && <span className="claimed-label"><Check size={15}/> Collected</span>}
      {status === "Rejected" && <span className="claimed-label">Rejected</span>}
      {status === "More Information Required" && <span className="claimed-label">More information needed</span>}
    </div>
  </article>;
}
