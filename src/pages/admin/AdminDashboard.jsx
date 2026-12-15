import { useEffect, useState } from 'react';
import { IMAGE_SLOTS } from '../../data/imageSlots';
import { useSiteImage } from '../../hooks/useSiteImage';
import {
  clearAdminSession,
  getBookingRefBlob,
  getBookings,
  getImageSlotsMeta,
  resetSiteImage,
  saveSiteImage,
  updateBookingStatus,
} from '../../utils/storage';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function ImageSlotCard({ slot, hasCustomMeta, onSaved }) {
  const currentSrc = useSiteImage(slot.id, slot.defaultUrl);
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setStatusMsg('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Invalid file type. Please select a JPG, JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum allowed size is 5MB.');
      return;
    }

    setError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!pendingFile) return;
    setSaving(true);
    setError('');
    try {
      await saveSiteImage(slot.id, pendingFile);
      setPendingFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl('');
      }
      setStatusMsg('Saved! Live on public site.');
      onSaved();
    } catch {
      setError('Failed to save image to browser storage.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setError('');
    try {
      await resetSiteImage(slot.id);
      setPendingFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl('');
      }
      setStatusMsg('Reset to original image.');
      onSaved();
    } catch {
      setError('Failed to reset image.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-wire bg-slab flex flex-col">
      <div className="p-4 border-b border-wire flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg uppercase">{slot.label}</h3>
          <p className="font-mono text-[11px] text-ash mt-0.5">{slot.location}</p>
        </div>
        {hasCustomMeta && (
          <span className="font-mono text-[10px] uppercase bg-crimson/20 text-crimson border border-crimson px-2 py-0.5 shrink-0">
            CUSTOM
          </span>
        )}
      </div>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center flex-1">
        <div>
          <div className="font-mono text-[10px] uppercase text-ash mb-1.5">CURRENT IMAGE</div>
          <div className="aspect-[4/3] bg-void border border-wire overflow-hidden">
            <img src={currentSrc} alt={slot.label} className="w-full h-full object-cover" />
          </div>
        </div>

        <div>
          <div className="font-mono text-[10px] uppercase text-ash mb-1.5">
            {previewUrl ? 'NEW PREVIEW (UNSAVED)' : 'REPLACEMENT'}
          </div>
          {previewUrl ? (
            <div className="aspect-[4/3] bg-void border border-crimson overflow-hidden">
              <img src={previewUrl} alt="New preview" className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="aspect-[4/3] bg-void border border-dashed border-wire flex items-center justify-center p-4 text-center">
              <span className="font-mono text-[11px] text-ash uppercase">
                Select JPG, PNG, or WebP (max 5MB)
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-wire flex flex-col gap-3">
        {error && <p className="font-mono text-xs text-crimson">{error}</p>}
        {statusMsg && <p className="font-mono text-xs text-bone">{statusMsg}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer border border-wire hover:border-bone bg-void text-bone font-mono text-xs uppercase px-3.5 py-2 transition-colors">
            {hasCustomMeta ? 'REPLACE IMAGE' : 'UPLOAD IMAGE'}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {pendingFile && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="bg-crimson hover:bg-crimson-dark text-bone font-mono text-xs font-bold uppercase px-4 py-2 transition-colors"
            >
              {saving ? 'SAVING...' : 'SAVE'}
            </button>
          )}

          {hasCustomMeta && (
            <button
              type="button"
              disabled={saving}
              onClick={handleReset}
              className="border border-wire hover:border-crimson text-ash hover:text-crimson font-mono text-xs uppercase px-3.5 py-2 transition-colors ml-auto"
            >
              RESET TO ORIGINAL
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [bookings, setBookings] = useState(() => getBookings());
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [refImageUrl, setRefImageUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [slotsMeta, setSlotsMeta] = useState(() => getImageSlotsMeta());

  useEffect(() => {
    let active = true;
    let url = '';

    async function loadRef() {
      if (!selectedBooking?.hasRefImage) {
        setRefImageUrl('');
        return;
      }
      const blob = await getBookingRefBlob(selectedBooking.id);
      if (active && blob) {
        url = URL.createObjectURL(blob);
        setRefImageUrl(url);
      }
    }

    loadRef();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [selectedBooking]);

  const handleStatusChange = (id, newStatus) => {
    const updated = updateBookingStatus(id, newStatus);
    setBookings(updated);
    if (selectedBooking?.id === id) {
      setSelectedBooking((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    onLogout();
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      b.placement.toLowerCase().includes(q) ||
      b.concept.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-void zine-grid-bg text-bone flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-slab/95 backdrop-blur-sm border-b border-wire px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <span className="font-display font-extrabold text-xl uppercase tracking-tight">
            HARSHA<span className="text-crimson">.</span> ADMIN
          </span>
          <span className="font-mono text-[11px] text-ash uppercase hidden sm:inline">
            STUDIO MANAGEMENT
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
          {[
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'bookings', label: 'Bookings' },
            { id: 'images', label: 'Manage Images' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={
                activeTab === tab.id
                  ? 'bg-crimson text-bone border border-crimson px-3.5 py-2 font-bold'
                  : 'bg-void text-ash hover:text-bone border border-wire px-3.5 py-2'
              }
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="border border-wire hover:border-crimson text-ash hover:text-crimson px-3.5 py-2 ml-2"
          >
            Logout
          </button>
        </nav>
      </header>

      <main className="flex-1 p-6 lg:p-10 max-w-7xl w-full mx-auto">
        {/* 1. DASHBOARD OVERVIEW */}
        {activeTab === 'dashboard' && (
          <section className="flex flex-col gap-6">
            <div>
              <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-1">OVERVIEW</div>
              <h1 className="font-display font-bold text-3xl uppercase">STUDIO DASHBOARD</h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-wire bg-slab p-6">
                <div className="font-mono text-xs text-ash uppercase">TOTAL BOOKINGS</div>
                <div className="font-display font-extrabold text-4xl text-bone mt-2">{bookings.length}</div>
              </div>
              {STATUS_OPTIONS.slice(0, 3).map((status) => (
                <div key={status} className="border border-wire bg-slab p-6">
                  <div className="font-mono text-xs text-ash uppercase">{status}</div>
                  <div className="font-display font-extrabold text-4xl text-crimson mt-2">
                    {bookings.filter((b) => b.status === status).length}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 2. BOOKINGS */}
        {activeTab === 'bookings' && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-1">CLIENT QUEUE</div>
                <h1 className="font-display font-bold text-3xl uppercase">BOOKINGS ({filteredBookings.length})</h1>
              </div>

              <div className="flex flex-wrap gap-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, placement..."
                  className="bg-slab border border-wire text-bone px-3.5 py-2 text-sm focus:border-crimson focus:ring-0 w-full sm:w-64"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slab border border-wire text-bone px-3.5 py-2 font-mono text-xs uppercase focus:border-crimson focus:ring-0"
                >
                  <option value="All">All Statuses</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 border border-wire bg-slab divide-y divide-wire">
                {filteredBookings.length === 0 ? (
                  <div className="p-8 text-center font-mono text-xs text-ash uppercase">
                    No booking requests found.
                  </div>
                ) : (
                  filteredBookings.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className={`w-full text-left p-4 hover:bg-void/60 transition-colors flex items-center justify-between gap-4 ${
                        selectedBooking?.id === b.id ? 'bg-void border-l-2 border-l-crimson' : ''
                      }`}
                    >
                      <div>
                        <div className="font-display font-bold text-base uppercase text-bone">{b.name}</div>
                        <div className="font-mono text-xs text-ash mt-0.5">
                          {b.style} · {b.placement} · {b.size}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] uppercase border border-wire px-2.5 py-1 text-crimson shrink-0">
                        {b.status}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="lg:col-span-6 border border-wire bg-slab p-6">
                {!selectedBooking ? (
                  <div className="h-full flex items-center justify-center font-mono text-xs text-ash uppercase py-12">
                    Select a booking to view full details
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-wire">
                      <div>
                        <div className="font-mono text-xs text-crimson uppercase">BOOKING DETAILS</div>
                        <h2 className="font-display font-bold text-2xl uppercase mt-1">{selectedBooking.name}</h2>
                      </div>
                      <select
                        value={selectedBooking.status}
                        onChange={(e) => handleStatusChange(selectedBooking.id, e.target.value)}
                        aria-label="Change booking status"
                        className="bg-void border border-wire text-bone px-3 py-1.5 font-mono text-xs uppercase focus:border-crimson focus:ring-0"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                      <div>
                        <span className="text-ash block">EMAIL</span>
                        <span className="text-bone">{selectedBooking.email}</span>
                      </div>
                      <div>
                        <span className="text-ash block">PHONE</span>
                        <span className="text-bone">{selectedBooking.phone}</span>
                      </div>
                      <div>
                        <span className="text-ash block">STYLE</span>
                        <span className="text-bone">{selectedBooking.style}</span>
                      </div>
                      <div>
                        <span className="text-ash block">PLACEMENT &amp; SIZE</span>
                        <span className="text-bone">{selectedBooking.placement} · {selectedBooking.size}</span>
                      </div>
                      <div>
                        <span className="text-ash block">BOOKING DATE</span>
                        <span className="text-bone">
                          {new Date(selectedBooking.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="font-mono text-xs text-ash uppercase mb-1">CONCEPT DESCRIPTION</div>
                      <p className="text-sm text-bone bg-void border border-wire p-3.5 leading-relaxed">
                        {selectedBooking.concept}
                      </p>
                    </div>

                    {selectedBooking.hasRefImage && (
                      <div>
                        <div className="font-mono text-xs text-ash uppercase mb-2">
                          REFERENCE IMAGE ({selectedBooking.refImageName})
                        </div>
                        {refImageUrl ? (
                          <img
                            src={refImageUrl}
                            alt="Customer reference"
                            className="max-h-64 border border-wire object-contain bg-void"
                          />
                        ) : (
                          <div className="font-mono text-xs text-ash">Loading reference image...</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 3. MANAGE IMAGES */}
        {activeTab === 'images' && (
          <section className="flex flex-col gap-6">
            <div>
              <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-1">WEBSITE ASSETS</div>
              <h1 className="font-display font-bold text-3xl uppercase">MANAGE IMAGES</h1>
              <p className="text-sm text-ash mt-1">
                Upload a replacement image (JPG, PNG, WebP) for any slot below. Changes apply immediately to the public website.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {IMAGE_SLOTS.map((slot) => (
                <ImageSlotCard
                  key={slot.id}
                  slot={slot}
                  hasCustomMeta={Boolean(slotsMeta[slot.id])}
                  onSaved={() => setSlotsMeta(getImageSlotsMeta())}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
