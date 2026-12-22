import React from "react";
import { Package, Search } from "lucide-react";
import DonationCard from "./DonationCard";
export default function DonationList({ donations, role, currentUser, query, setQuery, category, setCategory, page, onClaim, onCollected, onReview }) {
  const filtered = donations.filter(d => {
    const q = `${d.name} ${d.donor} ${d.location} ${d.category}`.toLowerCase().includes(query.toLowerCase());
    const c = category === "All categories" || d.category === category;
    const p = page === "my-donations" ? true : page === "claimed" ? (d.status === "Claimed" || d.status === "Collected") && d.claimed_by_user_id === currentUser?.id : page === "verification" ? d.status === "Pending NGO Review" : d.status === "Verified";
    const visibleForRole = role === "ngo" ? true : page === "my-donations";
    return q && c && p && visibleForRole;
  });
  const heading = page === "claimed" ? "Claimed donations" : page === "my-donations" ? "Your listings" : page === "verification" ? "Awaiting NGO review" : "Available near you";
  return <div className="list-panel"><div className="section-heading"><div><h2>{heading}</h2><p>{page === "verification" ? "Review donor declarations and evidence before food can be claimed." : "Browse and manage community food rescue activity."}</p></div><span className="result-count">{filtered.length} LISTINGS</span></div>
    <div className="filter-row"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search food, donor or location..."/></div><select value={category} onChange={e=>setCategory(e.target.value)}><option>All categories</option><option>Prepared meals</option><option>Bakery</option><option>Fruits & vegetables</option><option>Groceries</option></select></div>
    <div className="donation-list">{filtered.length === 0 ? <div className="empty-state"><Package size={30}/><strong>No donations found</strong><span>Try another search or category.</span></div> : filtered.map(d=><DonationCard key={d.id} donation={d} role={role} onClaim={onClaim} onCollected={onCollected} onReview={onReview}/>)}</div>
  </div>;
}
