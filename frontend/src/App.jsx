import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import Sidebar from "./components/common/Sidebar";
import Topbar from "./components/common/Topbar";
import StatsCards from "./components/dashboard/StatsCards";
import RightSidebar from "./components/dashboard/RightSidebar";
import DonationList from "./components/donations/DonationList";
import DonationFormModal from "./components/donations/DonationFormModal";
import ReviewPanel from "./components/verification/ReviewPanel";
import AuthPage from "./pages/AuthPage";
import StoryMode from "./pages/StoryMode";
import { useAuth } from "./context/AuthContext";
import { api } from "./services/apiClient";

const PAGE_LABELS = { discover: "Discover food", claimed: "My claimed food", "my-donations": "My donations", verification: "Food verification", story: "The Last Plate" };
export default function App() {
  const { user, loading: authLoading, logout } = useAuth();
  const role = user?.role || "ngo";
  const [page, setPage] = useState("discover");
  const [donations, setDonations] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [showForm, setShowForm] = useState(false);
  const [reviewing, setReviewing] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const notify = useCallback((message) => { setToast(message); window.setTimeout(() => setToast(""), 3200); }, []);
  const refresh = useCallback(async () => {
    if (!user) return;
    setLoadError(""); setLoading(true);
    try { const rows = await api.listDonations(); setDonations(rows); }
    catch (e) { setLoadError(e.message); }
    finally { setLoading(false); }
  }, [user]);
  useEffect(() => {
    if (user) { setPage(user.role === "ngo" ? "discover" : "my-donations"); refresh(); }
  }, [user?.id, refresh]);
  const claimedCount = useMemo(() => donations.filter(d => d.status === "Claimed" && d.claimed_by_user_id === user?.id).length, [donations, user?.id]);
  const createDonation = async (fd) => { setBusy(true); try { await api.createDonation(fd); await refresh(); setShowForm(false); setPage("my-donations"); notify("Donation submitted and sent for NGO review."); } finally { setBusy(false); } };
  const claim = async (id) => { setBusy(true); try { await api.claimDonation(id); await refresh(); notify("Donation claimed. Coordinate collection with the donor."); } catch (e) { notify(e.message); } finally { setBusy(false); } };
  const collected = async (id) => { setBusy(true); try { await api.markCollected(id); await refresh(); notify("Collection status updated."); } catch (e) { notify(e.message); } finally { setBusy(false); } };
  const review = async (id, payload) => { setBusy(true); try { await api.reviewDonation(id, payload); await refresh(); setReviewing(null); notify(payload.decision === "approve" ? "Donation approved and available to claim." : payload.decision === "reject" ? "Donation rejected." : "More information requested."); } finally { setBusy(false); } };

  if (authLoading) return <div className="auth-loading"><div className="brand-mark"><span>♥</span></div><b>Loading ShareBite…</b></div>;
  if (!user) return <AuthPage />;
  const pageTitle = PAGE_LABELS[page] || "Overview";
  return <div className="app-shell">
    <Sidebar role={role} user={user} page={page} setPage={setPage} mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} claimedCount={claimedCount} notify={notify} onLogout={logout}/>
    <main className="main-content"><Topbar title={pageTitle} setMobileMenu={setMobileMenu} notify={notify} user={user} apiStatus={loadError ? "API OFFLINE" : loading ? "SYNCING" : "API CONNECTED"} onLogout={logout}/><div className="page-wrap">
      {page === "story" ? <StoryMode/> : <>
      <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> LET'S MAKE AN IMPACT TODAY</div><h1>{page === "discover" ? `Welcome, ${user.organization_name}` : page === "claimed" ? "Your claimed donations" : page === "my-donations" ? "Your food donations" : "Food safety review"}</h1><p>{page === "discover" ? "Find reviewed surplus food and turn it into someone’s next meal." : page === "claimed" ? "Keep track of food your organisation has rescued." : page === "my-donations" ? "Share surplus food and follow its verification and collection status." : "Review donor declarations and evidence before food can be claimed."}</p></div><div className="welcome-actions">{role === "donor" && <button className="primary-btn" onClick={() => setShowForm(true)}><Plus size={17}/> Add donation</button>}</div></section>
      <StatsCards donations={donations}/>
      {loadError && <div className="api-error"><AlertCircle size={18}/><div><b>Cannot reach ShareBite backend</b><span>{loadError} — start the FastAPI server and retry.</span></div><button className="secondary-btn" onClick={refresh}><RefreshCw size={15}/> Retry</button></div>}
      <section className="content-grid"><DonationList donations={donations} role={role} currentUser={user} query={query} setQuery={setQuery} category={category} setCategory={setCategory} page={page} onClaim={claim} onCollected={collected} onReview={setReviewing}/><RightSidebar donations={donations}/></section>
      <footer>© 2026 ShareBite <span>·</span> Built for communities, powered by kindness. <span className="footer-right">A little food can make a big difference. ♥</span></footer>
      </>}
    </div></main>
    {showForm && <DonationFormModal onClose={() => setShowForm(false)} onSubmit={createDonation} busy={busy}/>}
    {reviewing && <ReviewPanel donation={reviewing} onClose={() => setReviewing(null)} onReview={review} busy={busy}/>}
    {toast && <div className="toast">{toast}</div>}
    {loading && <div className="loading-pill">Syncing your workspace…</div>}
  </div>;
}
