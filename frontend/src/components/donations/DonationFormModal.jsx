import React, { useState } from "react";
import { Clock3, Heart, ShieldCheck, UploadCloud, X } from "lucide-react";
const localInput = (date) => { const d = new Date(date.getTime() - date.getTimezoneOffset()*60000); return d.toISOString().slice(0,16); };
export default function DonationFormModal({ onClose, onSubmit, busy }) {
  const now = new Date();
  const [form, setForm] = useState({ name:"", category:"Prepared meals", quantity:"", unit:"meals", location:"", description:"", cooked_at:localInput(new Date(now.getTime()-60*60000)), collect_before:localInput(new Date(now.getTime()+2*60*60000)), storage_condition:"Hot-held", storage_temperature:"65", allergens:"Not specified", hygiene_confirmed:false, safe_packaging_confirmed:false });
  const [photo,setPhoto] = useState(null);
  const [error,setError] = useState("");
  const update = (key,value) => setForm(old=>({...old,[key]:value}));
  const submit = async (e) => { e.preventDefault(); setError(""); if(!photo){setError("Please upload a clear photograph of the donated food.");return;} if(!form.hygiene_confirmed || !form.safe_packaging_confirmed){setError("Please confirm both food hygiene and safe packaging declarations.");return;}
    const fd = new FormData(); Object.entries(form).forEach(([k,v])=>fd.append(k, k==="cooked_at"||k==="collect_before" ? new Date(v).toISOString() : String(v))); fd.append("photo",photo);
    try { await onSubmit(fd); } catch(err) { setError(err.message); }
  };
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="donation-modal safety-form" onSubmit={submit}>
    <div className="modal-heading"><div><span className="eyebrow"><ShieldCheck size={13}/> FOOD SAFETY SUBMISSION</span><h2>Share a donation</h2><p>Food details and safety declarations are required for NGO review.</p></div><button type="button" className="icon-btn" onClick={onClose}><X size={19}/></button></div>
    <label>Food item name<input required maxLength="160" placeholder="e.g. Fresh vegetable meal boxes" value={form.name} onChange={e=>update("name",e.target.value)}/></label>
    <div className="form-two"><label>Category<select value={form.category} onChange={e=>update("category",e.target.value)}><option>Prepared meals</option><option>Bakery</option><option>Fruits & vegetables</option><option>Groceries</option></select></label><label>Quantity<input required type="number" min="1" value={form.quantity} onChange={e=>update("quantity",e.target.value)}/></label></div>
    <div className="form-two"><label>Unit<select value={form.unit} onChange={e=>update("unit",e.target.value)}><option>meals</option><option>items</option><option>kg</option><option>packs</option></select></label><label>Pickup location<input required placeholder="Area, city" value={form.location} onChange={e=>update("location",e.target.value)}/></label></div>
    <div className="form-two"><label>Cooking date & time<input required type="datetime-local" value={form.cooked_at} onChange={e=>update("cooked_at",e.target.value)}/></label><label>Collect before<input required type="datetime-local" value={form.collect_before} onChange={e=>update("collect_before",e.target.value)}/></label></div>
    <div className="safety-rule"><Clock3 size={16}/><span>Food must be listed within <b>6 hours of cooking</b>. The backend checks this at submission.</span></div>
    <div className="form-two"><label>Storage condition<select value={form.storage_condition} onChange={e=>update("storage_condition",e.target.value)}><option>Hot-held</option><option>Refrigerated</option><option>Room temperature</option></select></label><label>Declared temperature (°C)<input required type="number" step="0.1" value={form.storage_temperature} onChange={e=>update("storage_temperature",e.target.value)}/></label></div>
    <label>Allergen information<input value={form.allergens} onChange={e=>update("allergens",e.target.value)} placeholder="e.g. wheat, dairy, nuts; or Not specified"/></label>
    <label>Description<textarea rows="2" placeholder="Ingredients, packaging and pickup instructions..." value={form.description} onChange={e=>update("description",e.target.value)}/></label>
    <label className="upload-field"><span><UploadCloud size={18}/> Food photograph (JPG, PNG or WEBP; max 5 MB)</span><input required type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)}/>{photo && <small>Selected: {photo.name}</small>}</label>
    <div className="declaration-box"><strong>Donor declarations</strong><label className="check-label"><input type="checkbox" checked={form.hygiene_confirmed} onChange={e=>update("hygiene_confirmed",e.target.checked)}/> I confirm that food was prepared and handled hygienically to the best of my knowledge.</label><label className="check-label"><input type="checkbox" checked={form.safe_packaging_confirmed} onChange={e=>update("safe_packaging_confirmed",e.target.checked)}/> I confirm that food is packed in clean, suitable containers and the details provided are accurate.</label></div>
    <p className="safety-disclaimer">These declarations and automated checks do not certify food as safe. NGO review and appropriate physical checks are still required before distribution.</p>
    {error && <div className="form-error">{error}</div>}
    <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit" disabled={busy}><Heart size={16}/>{busy?"Submitting...":"Submit for NGO review"}</button></div>
  </form></div>;
}
