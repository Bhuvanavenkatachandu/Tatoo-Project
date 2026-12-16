import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../utils/motion';
import { useMagnetic } from '../hooks/useMagnetic';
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

const INPUT_CLS =
  'peer w-full bg-transparent border-0 text-bone px-3.5 pt-6 pb-2 text-sm placeholder:text-transparent focus:placeholder:text-ash/50 focus:ring-0 focus:outline-none';
const LABEL_CLS =
  'pointer-events-none absolute left-3.5 top-1.5 origin-left font-mono text-[10px] uppercase tracking-widest text-ash transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-xs peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-crimson';
const STATIC_LABEL_CLS = 'absolute left-3.5 top-1.5 font-mono text-[10px] uppercase tracking-widest text-ash';

/** Text input / textarea with a floating label and a crimson focus line. */
function FloatField({ id, label, value, onChange, placeholder, type = 'text', multiline = false, required = true }) {
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className="field">
      <Tag
        id={id}
        type={multiline ? undefined : type}
        rows={multiline ? 3 : undefined}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={INPUT_CLS}
      />
      <label htmlFor={id} className={LABEL_CLS}>
        {label}
      </label>
    </div>
  );
}

function SuccessPanel() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const check = el.querySelector('.check-path');
      const len = check.getTotalLength();
      gsap.set(check, { strokeDasharray: len, strokeDashoffset: len });
      gsap
        .timeline()
        .from(el, { opacity: 0, y: 24, scale: 0.97, duration: 0.5, ease: 'power3.out' })
        .from('.check-ring', { scale: 0.4, opacity: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(2)' }, 0.1)
        .to(check, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 0.35)
        .from('.success-line', { opacity: 0, y: 10, stagger: 0.1, duration: 0.4 }, 0.6);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} id="bz-success" role="status" className="border border-crimson bg-slab p-6 flex flex-col items-start gap-4">
      <svg viewBox="0 0 48 48" className="h-14 w-14" fill="none" aria-hidden="true">
        <circle className="check-ring" cx="24" cy="24" r="21" stroke="#C81E1E" strokeWidth="2" />
        <path className="check-path" d="M14 25 L21 32 L34 17" stroke="#C81E1E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="success-line font-mono text-xs text-crimson uppercase">INQUIRY SAVED // QUEUE CONFIRMED</div>
      <p className="success-line text-sm text-bone">
        Your consultation request has been recorded. Harsha will review your placement and concept and follow up via email.
      </p>
    </div>
  );
}

export default function BookingSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef(null);
  const submitRef = useMagnetic(0.15);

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
      <div data-reveal className="max-w-3xl mx-auto border border-wire bg-void p-6 sm:p-10">
        <div className="font-mono text-xs text-crimson uppercase tracking-widest mb-2">PRIVATE CONSULTATION</div>
        <h2 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight mb-3">
          YOUR IDEA. YOUR INK.
        </h2>
        <p className="text-sm text-ash mb-8">
          Complete the consultation brief below. Inquiries are validated and saved directly to Harsha&apos;s booking queue.
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-wire border border-wire mb-8 font-mono text-[11px] uppercase tracking-widest text-bone">
          {['Reply within 24h', 'Custom only · No flash', 'Deposit secures your slot'].map((t) => (
            <li key={t} className="bg-slab px-4 py-3 flex items-center gap-2">
              <span className="text-crimson">●</span>
              {t}
            </li>
          ))}
        </ul>

        {!submitted ? (
          <form id="inline-booking-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FloatField id="bz-name" label="Full Name *" value={form.name} onChange={handleChange('name')} placeholder="Aarav Mehta" />
              <FloatField id="bz-email" label="Email Address *" type="email" value={form.email} onChange={handleChange('email')} placeholder="aarav@example.com" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FloatField id="bz-phone" label="Phone *" type="tel" value={form.phone} onChange={handleChange('phone')} placeholder="+91 98765 43210" />
              <div className="field">
                <select
                  id="bz-style"
                  value={form.style}
                  onChange={handleChange('style')}
                  className="w-full bg-transparent border-0 text-bone px-3.5 pt-6 pb-2 text-sm focus:ring-0 focus:outline-none [&>option]:bg-slab"
                >
                  <option>Neo-Traditional</option>
                  <option>Blackwork</option>
                  <option>Neo-Japanese</option>
                  <option>Fine Line</option>
                </select>
                <label htmlFor="bz-style" className={STATIC_LABEL_CLS}>Preferred Style</label>
              </div>
              <FloatField id="bz-size" label="Approx. Size *" value={form.size} onChange={handleChange('size')} placeholder="e.g. 6 inches" />
            </div>

            <FloatField id="bz-placement" label="Body Placement *" value={form.placement} onChange={handleChange('placement')} placeholder="e.g. Outer Forearm" />

            <FloatField
              id="bz-concept"
              label="Concept Description *"
              multiline
              value={form.concept}
              onChange={handleChange('concept')}
              placeholder="Describe your idea, mood, and references..."
            />

            <div>
              <label htmlFor="bz-ref" className="block font-mono text-[10px] uppercase tracking-widest text-ash mb-1.5">Reference Images (Optional)</label>
              <div className="field">
                <input
                  ref={fileInputRef}
                  id="bz-ref"
                  type="file"
                  accept="image/*"
                  multiple
                  className="w-full bg-transparent border-0 text-ash text-xs p-2 file:mr-4 file:py-1.5 file:px-3 file:border-0 file:bg-crimson file:text-bone file:font-mono file:uppercase"
                />
              </div>
            </div>

            {error && (
              <p id="bz-error" role="alert" className="font-mono text-xs text-crimson border border-crimson bg-crimson/10 p-3">
                {error}
              </p>
            )}

            <button
              ref={submitRef}
              type="submit"
              id="bz-submit"
              disabled={submitting}
              className="group min-h-12 bg-crimson hover:bg-crimson-dark disabled:opacity-60 text-bone font-mono text-sm font-bold uppercase tracking-widest py-4 px-6 transition-colors"
            >
              {submitting ? (
                'SAVING INQUIRY...'
              ) : (
                <>
                  SUBMIT CONSULTATION INQUIRY{' '}
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <SuccessPanel />
        )}
      </div>
    </section>
  );
}
