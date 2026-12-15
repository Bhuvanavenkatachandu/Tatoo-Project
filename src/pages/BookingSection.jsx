import { useRef, useState } from 'react';
import { saveBooking } from '../utils/storage';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  style: 'Neo-Traditional',
  size: '',
  placement: '',
  concept: '',
};

export default function BookingSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, phone, size, placement, concept } = form;
    if (!name.trim() || !email.includes('@') || !phone.trim() || !size.trim() || !placement.trim() || !concept.trim()) {
      setError('Please complete all required fields (including a valid email, placement, and concept).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const refFile = fileInputRef.current?.files?.[0] || null;
      await saveBooking(form, refFile);
      setSubmitted(true);
    } catch {
      setError('Failed to save inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="p-6 sm:p-10 lg:p-14 bg-slab">
      <div className="max-w-3xl mx-auto border border-wire bg-void p-6 sm:p-10">
        <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-2">PRIVATE CONSULTATION</div>
        <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight mb-3">
          YOUR IDEA. YOUR INK.
        </h2>
        <p className="text-sm text-ash mb-8">
          Complete the consultation brief below. Inquiries are validated and saved directly to Harsha&apos;s booking queue.
        </p>

        {!submitted ? (
          <form id="inline-booking-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bz-name" className="block font-mono text-xs uppercase text-ash mb-1.5">Full Name *</label>
                <input
                  id="bz-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange('name')}
                  placeholder="Aarav Mehta"
                  className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
                />
              </div>
              <div>
                <label htmlFor="bz-email" className="block font-mono text-xs uppercase text-ash mb-1.5">Email Address *</label>
                <input
                  id="bz-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="aarav@example.com"
                  className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="bz-phone" className="block font-mono text-xs uppercase text-ash mb-1.5">Phone *</label>
                <input
                  id="bz-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={handleChange('phone')}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
                />
              </div>
              <div>
                <label htmlFor="bz-style" className="block font-mono text-xs uppercase text-ash mb-1.5">Preferred Style</label>
                <select
                  id="bz-style"
                  value={form.style}
                  onChange={handleChange('style')}
                  className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
                >
                  <option>Neo-Traditional</option>
                  <option>Blackwork</option>
                  <option>Neo-Japanese</option>
                  <option>Fine Line</option>
                </select>
              </div>
              <div>
                <label htmlFor="bz-size" className="block font-mono text-xs uppercase text-ash mb-1.5">Approx. Size *</label>
                <input
                  id="bz-size"
                  type="text"
                  required
                  value={form.size}
                  onChange={handleChange('size')}
                  placeholder="e.g. 6 inches"
                  className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bz-placement" className="block font-mono text-xs uppercase text-ash mb-1.5">Body Placement *</label>
              <input
                id="bz-placement"
                type="text"
                required
                value={form.placement}
                onChange={handleChange('placement')}
                placeholder="e.g. Outer Forearm"
                className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
              />
            </div>

            <div>
              <label htmlFor="bz-concept" className="block font-mono text-xs uppercase text-ash mb-1.5">Concept Description *</label>
              <textarea
                id="bz-concept"
                rows={3}
                required
                value={form.concept}
                onChange={handleChange('concept')}
                placeholder="Describe your idea, mood, and references..."
                className="w-full bg-slab border border-wire text-bone px-3.5 py-2.5 text-sm focus:border-crimson focus:ring-0"
              />
            </div>

            <div>
              <label htmlFor="bz-ref" className="block font-mono text-xs uppercase text-ash mb-1.5">Reference Images (Optional)</label>
              <input
                ref={fileInputRef}
                id="bz-ref"
                type="file"
                accept="image/*"
                multiple
                className="w-full bg-slab border border-wire text-ash text-xs p-2 file:mr-4 file:py-1.5 file:px-3 file:border-0 file:bg-crimson file:text-bone file:font-mono file:uppercase"
              />
            </div>

            {error && (
              <p id="bz-error" className="font-mono text-xs text-crimson border border-crimson bg-crimson/10 p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              id="bz-submit"
              disabled={submitting}
              className="bg-crimson hover:bg-crimson-dark text-bone font-mono text-sm font-bold uppercase tracking-widest py-4 px-6 transition-colors"
            >
              {submitting ? 'SAVING INQUIRY...' : 'SUBMIT CONSULTATION INQUIRY ↗'}
            </button>
          </form>
        ) : (
          <div id="bz-success" className="border border-crimson bg-slab p-6 flex flex-col gap-3">
            <div className="font-mono text-xs text-crimson uppercase">INQUIRY SAVED // QUEUE CONFIRMED</div>
            <p className="text-sm text-bone">
              Your consultation request has been recorded. Harsha will review your placement and concept and follow up via email.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
