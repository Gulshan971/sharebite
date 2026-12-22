import React, { useState } from "react";
import { CheckCircle2, X, ShieldCheck } from "lucide-react";
import useFoodPhoto from "../../hooks/useFoodPhoto";
export default function ReviewPanel({ donation, onClose, onReview, busy }) {
  const photo = useFoodPhoto(donation.photo_url);
  const [note,setNote] = useState("Donor declarations and submitted details reviewed.");
  const [error,setError] = useState("");
  const decide = async (decision) => { if(note.trim().length<3){setError("Please enter a review note.");return;} setError(""); try{await onReview(donation.id,{decision,note});}catch(e){setError(e.message);} };
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="donation-modal review-modal"><div className="modal-heading"><div><span className="eyebrow"><ShieldCheck size={13}/> NGO FOOD REVIEW</span><h2>{donation.name}</h2><p>Review donor-provided details before approving the listing.</p></div><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>
    {photo && <img className="review-photo" src={photo} alt="Donor submitted food evidence"/>}
    <div className="review-facts"><div><small>Donor</small><b>{donation.donor}</b></div><div><small>Cooking time</small><b>{new Date(donation.cooked_at).toLocaleString()}</b></div><div><small>Storage</small><b>{donation.storage_condition} · {donation.storage_temperature}°C</b></div><div><small>Allergens</small><b>{donation.allergens}</b></div><div><small>Hygiene declaration</small><b>{donation.hygiene_confirmed?"Confirmed":"Not confirmed"}</b></div><div><small>Packaging declaration</small><b>{donation.safe_packaging_confirmed?"Confirmed":"Not confirmed"}</b></div></div>
    <label>Review note<textarea rows="3" value={note} onChange={e=>setNote(e.target.value)}/></label><p className="safety-disclaimer">Reviewing this submission is not a laboratory test or food-safety certification. Follow your organization's physical inspection and food-handling procedures.</p>{error&&<div className="form-error">{error}</div>}
    <div className="modal-actions review-actions"><button className="secondary-btn" disabled={busy} onClick={()=>decide("request_info")}>Request information</button><button className="reject-btn" disabled={busy} onClick={()=>decide("reject")}>Reject</button><button className="primary-btn" disabled={busy} onClick={()=>decide("approve")}><CheckCircle2 size={16}/> Approve</button></div>
  </section></div>;
}
