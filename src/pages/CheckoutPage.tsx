import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';

// ─── TYPES ────────────────────────────────────────────────────────────────────
type Page = 'home' | 'cart' | 'checkout' | 'product' | 'admin';

type Props = {
  onNavigate: (page: Page) => void;
};

type FormData = {
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

// ─── WILAYAS ──────────────────────────────────────────────────────────────────
const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra',
  'Béchar','Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret',
  'Tizi Ouzou','Alger','Djelfa','Jijel','Sétif','Saïda','Skikda',
  'Sidi Bel Abbès','Annaba','Guelma','Constantine','Médéa','Mostaganem',
  "M'Sila",'Mascara','Ouargla','Oran','El Bayadh','Illizi',
  'Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
  'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
  'Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar',
  'Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt',
  'Djanet',"El M'Ghair",'El Meniaa',
];

// ─── STEP DEFINITIONS ─────────────────────────────────────────────────────────
const STEPS = ['Identité', 'Livraison', 'Confirmation'];

// ─── INLINE STYLES ───────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=Jost:wght@300;400;500&display=swap');

  .co-root *,
  .co-root *::before,
  .co-root *::after { box-sizing: border-box; }

  .co-root {
    --rose:       #F2C4CE;
    --rose-mid:   #D4899A;
    --rose-light: #FAF0F2;
    --noir:       #1A1A1A;
    --gris:       #7A7A7A;
    --or:         #C9A84C;
    --or-light:   #E8D5A3;
    --blanc:      #FDFAF8;
    --danger:     #8B2635;
    --success:    #3D7A5B;
    --ff-serif:   'Cormorant Garamond', Georgia, serif;
    --ff-sans:    'Jost', system-ui, sans-serif;
    font-family: var(--ff-sans);
    font-weight: 300;
    color: var(--noir);
    -webkit-font-smoothing: antialiased;
  }

  /* ── Page layout ─────────────────────────────── */
  .co-page {
    min-height: 100vh;
    background: var(--blanc);
    padding: 80px 16px 60px;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .co-inner {
    width: 100%;
    max-width: 900px;
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 40px;
    align-items: start;
  }

  @media (max-width: 768px) {
    .co-inner { grid-template-columns: 1fr; }
    .co-summary { order: -1; }
  }

  /* ── Header ──────────────────────────────────── */
  .co-header {
    grid-column: 1 / -1;
    text-align: center;
    margin-bottom: 8px;
  }
  .co-eyebrow {
    font-size: 10px;
    letter-spacing: 4px;
    text-transform: uppercase;
    color: var(--or);
    margin-bottom: 10px;
  }
  .co-title {
    font-family: var(--ff-serif);
    font-size: clamp(32px, 6vw, 52px);
    font-weight: 300;
    line-height: 1;
    margin-bottom: 0;
  }
  .co-title em { font-style: italic; color: var(--rose-mid); }

  /* ── Stepper ─────────────────────────────────── */
  .co-stepper {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0;
    margin-bottom: 8px;
  }
  .co-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    position: relative;
    min-width: 90px;
  }
  .co-step-circle {
    width: 34px; height: 34px;
    border-radius: 50%;
    border: 1.5px solid #D8CCC8;
    background: white;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px;
    font-weight: 500;
    color: var(--gris);
    transition: all 0.35s ease;
    position: relative;
    z-index: 1;
  }
  .co-step.active   .co-step-circle { border-color: var(--or); background: var(--or); color: white; }
  .co-step.done     .co-step-circle { border-color: var(--success); background: var(--success); color: white; }
  .co-step-label {
    font-size: 10px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--gris);
    transition: color 0.3s;
  }
  .co-step.active .co-step-label { color: var(--or); }
  .co-step.done   .co-step-label { color: var(--success); }
  .co-step-line {
    flex: 1;
    height: 1px;
    background: #E0D8D5;
    margin-bottom: 22px;
    min-width: 40px;
    max-width: 80px;
  }

  /* ── Form panel ──────────────────────────────── */
  .co-form-panel {
    background: white;
    padding: 36px;
    border: 1px solid #EDE5E2;
    animation: coFadeUp 0.4s ease both;
  }
  @keyframes coFadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .co-section-label {
    font-size: 10px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--or);
    margin-bottom: 22px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .co-section-label::after {
    content: '';
    flex: 1; height: 1px;
    background: linear-gradient(to right, var(--or-light), transparent);
  }

  .co-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .co-row.full { grid-template-columns: 1fr; }
  @media (max-width: 480px) { .co-row { grid-template-columns: 1fr; } }

  .co-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 16px;
  }
  .co-label {
    font-size: 10px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--gris);
    font-weight: 500;
  }
  .co-input, .co-select, .co-textarea {
    border: 1px solid #E0D8D5;
    padding: 12px 14px;
    font-size: 14px;
    font-family: var(--ff-sans);
    font-weight: 300;
    color: var(--noir);
    background: white;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    outline: none;
    border-radius: 0;
    -webkit-appearance: none;
  }
  .co-input:focus, .co-select:focus, .co-textarea:focus {
    border-color: var(--rose-mid);
    box-shadow: 0 0 0 3px rgba(212,137,154,0.12);
  }
  .co-input.error, .co-select.error, .co-textarea.error {
    border-color: var(--danger);
    box-shadow: 0 0 0 3px rgba(139,38,53,0.08);
  }
  .co-input.valid {
    border-color: var(--success);
  }
  .co-error {
    font-size: 11px;
    color: var(--danger);
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .co-textarea { resize: vertical; min-height: 80px; }

  /* Phone input with flag ────────────────────── */
  .co-phone-wrap {
    display: flex;
    border: 1px solid #E0D8D5;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .co-phone-wrap:focus-within {
    border-color: var(--rose-mid);
    box-shadow: 0 0 0 3px rgba(212,137,154,0.12);
  }
  .co-phone-wrap.error { border-color: var(--danger); }
  .co-phone-prefix {
    padding: 12px 12px;
    font-size: 13px;
    font-family: var(--ff-sans);
    color: var(--gris);
    background: #F8F3F1;
    border-right: 1px solid #E0D8D5;
    white-space: nowrap;
    user-select: none;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .co-phone-wrap input {
    border: none;
    padding: 12px 14px;
    font-size: 14px;
    font-family: var(--ff-sans);
    color: var(--noir);
    background: white;
    flex: 1;
    outline: none;
  }

  /* Char counter */
  .co-char-counter {
    font-size: 10px;
    color: var(--gris);
    text-align: right;
    margin-top: -10px;
    margin-bottom: 8px;
  }

  /* ── Navigation buttons ───────────────────────── */
  .co-nav {
    display: flex;
    gap: 12px;
    margin-top: 28px;
    flex-wrap: wrap;
  }
  .co-btn-primary {
    flex: 1;
    padding: 14px 24px;
    background: var(--noir);
    color: white;
    font-family: var(--ff-sans);
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
    font-weight: 500;
    border: 1px solid var(--noir);
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .co-btn-primary:hover:not(:disabled) {
    background: var(--or);
    border-color: var(--or);
  }
  .co-btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .co-btn-secondary {
    padding: 14px 20px;
    background: transparent;
    color: var(--noir);
    font-family: var(--ff-sans);
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
    font-weight: 400;
    border: 1px solid #D0C8C5;
    cursor: pointer;
    transition: all 0.3s;
  }
  .co-btn-secondary:hover { border-color: var(--noir); }

  /* ── Summary card ────────────────────────────── */
  .co-summary {
    background: white;
    border: 1px solid #EDE5E2;
    padding: 28px;
    position: sticky;
    top: 88px;
  }
  .co-summary-title {
    font-family: var(--ff-serif);
    font-size: 20px;
    font-weight: 400;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid #EDE5E2;
  }
  .co-summary-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 10px 0;
    border-bottom: 1px solid #F5EEE9;
    gap: 8px;
  }
  .co-summary-item:last-of-type { border-bottom: none; }
  .co-summary-item-name {
    font-size: 13px;
    color: var(--noir);
    flex: 1;
  }
  .co-summary-item-detail {
    font-size: 11px;
    color: var(--gris);
    margin-top: 2px;
  }
  .co-summary-item-price {
    font-family: var(--ff-serif);
    font-size: 15px;
    white-space: nowrap;
  }
  .co-summary-total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #EDE5E2;
  }
  .co-summary-total-label {
    font-size: 10px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--gris);
  }
  .co-summary-total-price {
    font-family: var(--ff-serif);
    font-size: 26px;
  }
  .co-cod-badge {
    margin-top: 16px;
    background: var(--rose-light);
    padding: 12px;
    font-size: 11px;
    color: var(--noir);
    text-align: center;
    letter-spacing: 0.5px;
    line-height: 1.7;
  }

  /* ── Success screen ───────────────────────────── */
  .co-success {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--blanc);
    padding: 24px;
  }
  .co-success-card {
    background: white;
    padding: 56px 48px;
    max-width: 480px;
    width: 100%;
    text-align: center;
    border: 1px solid #EDE5E2;
    animation: coFadeUp 0.5s ease;
  }
  .co-success-icon {
    width: 64px; height: 64px;
    background: #EBF5EF;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 24px;
    animation: coPop 0.5s ease 0.2s both;
  }
  @keyframes coPop {
    from { transform: scale(0.6); opacity: 0; }
    to   { transform: scale(1);   opacity: 1; }
  }
  .co-success-title {
    font-family: var(--ff-serif);
    font-size: 36px;
    font-weight: 300;
    margin-bottom: 12px;
  }
  .co-success-sub {
    font-size: 14px;
    color: var(--gris);
    line-height: 2;
    margin-bottom: 28px;
  }
  .co-success-box {
    background: var(--rose-light);
    padding: 20px;
    margin-bottom: 28px;
    border-left: 3px solid var(--rose-mid);
  }
  .co-success-box-label {
    font-size: 10px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--gris);
    margin-bottom: 4px;
  }
  .co-success-box-value {
    font-family: var(--ff-serif);
    font-size: 28px;
  }

  /* ── Progress bar (submitting) ───────────────── */
  .co-progress-bar {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: var(--rose-light);
    z-index: 9999;
  }
  .co-progress-fill {
    height: 100%;
    background: var(--or);
    animation: coProgress 1.8s ease infinite;
  }
  @keyframes coProgress {
    0%   { width: 0%; opacity: 1; }
    70%  { width: 85%; opacity: 1; }
    100% { width: 100%; opacity: 0; }
  }

  /* ── Review step ─────────────────────────────── */
  .co-review-row {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px solid #F5EEE9;
    font-size: 13px;
  }
  .co-review-row:last-child { border-bottom: none; }
  .co-review-key {
    font-size: 10px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--gris);
    padding-top: 2px;
  }
  .co-review-val { font-family: var(--ff-serif); font-size: 15px; }
`;

// ─── ICONS (inline SVG, no dep) ───────────────────────────────────────────────
function IconCheck({ color = 'currentColor', size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function IconChevron({ dir = 'right', size = 16 }) {
  const d = dir === 'right' ? 'M9 18l6-6-6-6' : 'M15 18l-6-6 6-6';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points={dir === 'right' ? '9 18 15 12 9 6' : '15 18 9 12 15 6'} />
    </svg>
  );
}
function IconLoader({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      style={{ animation: 'spin 0.9s linear infinite' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
  );
}
function IconEdit({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function CheckoutPage({ onNavigate }: Props) {
  const { items, totalPrice, clearCart } = useCart();

  // ── State ─────────────────────────────────────────────────────────────────
  const [step, setStep]           = useState(0);          // 0=Identité, 1=Livraison, 2=Confirmation
  const [form, setForm]           = useState<FormData>({
    first_name: '', last_name: '', phone: '',
    address: '', city: '', notes: '',
  });
  const [errors, setErrors]       = useState<FormErrors>({});
  const [touched, setTouched]     = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]     = useState(false);
  const [orderId, setOrderId]     = useState<string | null>(null);

  const firstInputRef = useRef<HTMLInputElement>(null);

  // ── Focus first input on step change ─────────────────────────────────────
  useEffect(() => {
    firstInputRef.current?.focus();
  }, [step]);

  // ── FIX: redirect only if cart is empty AND we haven't just succeeded ────
  // Bug original : la redirection se déclenchait après clearCart() avant
  // que success=true soit rendu, provoquant une navigation non désirée.
  useEffect(() => {
    if (items.length === 0 && !success) {
      onNavigate('home');
    }
  }, [items.length, success, onNavigate]);

  // ── Field setter (one liner) ──────────────────────────────────────────────
  const set = <K extends keyof FormData>(key: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [key]: e.target.value }));
      setTouched(t => ({ ...t, [key]: true }));
      // Live clear error on change
      if (errors[key]) setErrors(err => ({ ...err, [key]: undefined }));
    };

  // ── Validation (per step) ─────────────────────────────────────────────────
  const validateStep = (s: number): boolean => {
    const e: FormErrors = {};

    if (s === 0) {
      if (!form.first_name.trim())  e.first_name = 'Prénom requis';
      if (!form.last_name.trim())   e.last_name  = 'Nom requis';
      const phone = form.phone.replace(/\s/g, '');
      if (!phone)                   e.phone = 'Téléphone requis';
      // ✅ FIX: pattern élargi — accepte 0XXXXXXXXX et +213XXXXXXXXX
      else if (!/^(0[5-7]\d{8}|\+213[5-7]\d{8}|00213[5-7]\d{8})$/.test(phone))
        e.phone = 'Format: 05XXXXXXXX ou +213 5XXXXXXXX';
    }

    if (s === 1) {
      if (!form.address.trim()) e.address = 'Adresse requise';
      if (!form.city)           e.city    = 'Wilaya requise';
    }

    setErrors(e);
    // Mark all fields as touched so errors show
    const keys: (keyof FormData)[] = s === 0
      ? ['first_name', 'last_name', 'phone']
      : ['address', 'city'];
    setTouched(t => Object.fromEntries(keys.map(k => [k, true])) as typeof t);

    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (submitting || items.length === 0) return;
    setSubmitting(true);

    try {
      // 1. Insert order row
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          first_name: form.first_name.trim(),
          last_name:  form.last_name.trim(),
          phone:      form.phone.trim(),
          address:    form.address.trim(),
          city:       form.city,
          notes:      form.notes.trim() || null,
          total:      totalPrice,
          status:     'En attente',
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Insert order items (batch)
      const orderItemsData = items.map(({ product, size, quantity }) => ({
        order_id:      order.id,
        product_id:    product.id,
        product_name:  product.name,
        product_image: product.images?.[0] ?? '',
        size,
        quantity,
        unit_price:    product.price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsData);

      if (itemsError) throw itemsError;

      // 3. Success — store id BEFORE clearCart to avoid premature redirect
      setOrderId(order.id);
      setSuccess(true);   // ← set success BEFORE clearCart
      clearCart();        // ← now safe: useEffect guard sees success=true

    } catch (err: any) {
      console.error('[CheckoutPage] submit error:', err);
      alert(`Erreur lors de la commande : ${err.message ?? 'Veuillez réessayer.'}`);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const isValid = (key: keyof FormData) => touched[key] && !errors[key] && form[key];
  const hasErr  = (key: keyof FormData) => touched[key] && !!errors[key];

  // ─────────────────────────────────────────────────────────────────────────
  // SUCCESS SCREEN
  // ─────────────────────────────────────────────────────────────────────────
  if (success) {
    return (
      <>
        <style>{css}</style>
        <div className="co-root co-success">
          <div className="co-success-card">
            <div className="co-success-icon">
              <IconCheck color="#3D7A5B" size={28} />
            </div>
            <h2 className="co-success-title">Commande <em style={{ fontStyle: 'italic', color: '#D4899A' }}>confirmée</em></h2>
            <p className="co-success-sub">
              Merci {form.first_name} ! Notre équipe vous contactera au{' '}
              <strong>{form.phone}</strong> pour confirmer la livraison.
            </p>
            {orderId && (
              <div className="co-success-box">
                <p className="co-success-box-label">Référence commande</p>
                <p className="co-success-box-value" style={{ fontSize: 14, fontFamily: 'monospace', letterSpacing: 1 }}>
                  #{orderId.slice(0, 8).toUpperCase()}
                </p>
              </div>
            )}
            <div className="co-success-box">
              <p className="co-success-box-label">Montant à payer à la livraison</p>
              <p className="co-success-box-value">{totalPrice.toLocaleString()} DA</p>
            </div>
            <button className="co-btn-primary" onClick={() => onNavigate('home')}>
              Retour à la boutique
            </button>
          </div>
        </div>
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // MAIN CHECKOUT
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{css}</style>
      {submitting && (
        <div className="co-progress-bar">
          <div className="co-progress-fill" />
        </div>
      )}

      <div className="co-root co-page">
        <div className="co-inner">

          {/* Header */}
          <div className="co-header">
            <p className="co-eyebrow">✦ Finaliser ma commande ✦</p>
            <h1 className="co-title">Commander <em>maintenant</em></h1>
          </div>

          {/* Stepper */}
          <div className="co-stepper">
            {STEPS.map((label, i) => (
              <>
                <div key={label} className={`co-step${step === i ? ' active' : i < step ? ' done' : ''}`}>
                  <div className="co-step-circle">
                    {i < step ? <IconCheck size={14} /> : i + 1}
                  </div>
                  <span className="co-step-label">{label}</span>
                </div>
                {i < STEPS.length - 1 && <div key={`line-${i}`} className="co-step-line" />}
              </>
            ))}
          </div>

          {/* ── STEP 0 : Identité ───────────────────────────────────────── */}
          {step === 0 && (
            <div className="co-form-panel">
              <p className="co-section-label">Vos informations personnelles</p>

              <div className="co-row">
                <div className="co-field">
                  <label className="co-label">Prénom</label>
                  <input
                    ref={firstInputRef}
                    className={`co-input${hasErr('first_name') ? ' error' : isValid('first_name') ? ' valid' : ''}`}
                    placeholder="Amira"
                    value={form.first_name}
                    onChange={set('first_name')}
                    onBlur={() => setTouched(t => ({ ...t, first_name: true }))}
                    autoComplete="given-name"
                  />
                  {hasErr('first_name') && <span className="co-error">⚠ {errors.first_name}</span>}
                </div>

                <div className="co-field">
                  <label className="co-label">Nom</label>
                  <input
                    className={`co-input${hasErr('last_name') ? ' error' : isValid('last_name') ? ' valid' : ''}`}
                    placeholder="Benali"
                    value={form.last_name}
                    onChange={set('last_name')}
                    onBlur={() => setTouched(t => ({ ...t, last_name: true }))}
                    autoComplete="family-name"
                  />
                  {hasErr('last_name') && <span className="co-error">⚠ {errors.last_name}</span>}
                </div>
              </div>

              <div className="co-field">
                <label className="co-label">Numéro de téléphone</label>
                {/* ✅ Custom phone input with +213 prefix */}
                <div className={`co-phone-wrap${hasErr('phone') ? ' error' : ''}`}>
                  <span className="co-phone-prefix">🇩🇿 +213</span>
                  <input
                    type="tel"
                    placeholder="0XXXXXXXXX"
                    value={form.phone}
                    onChange={set('phone')}
                    onBlur={() => setTouched(t => ({ ...t, phone: true }))}
                    autoComplete="tel"
                    inputMode="tel"
                  />
                </div>
                {hasErr('phone')
                  ? <span className="co-error">⚠ {errors.phone}</span>
                  : <span style={{ fontSize: 11, color: 'var(--gris)', marginTop: 4 }}>
                      Ex : 0551 234 567 ou +213 551 234 567
                    </span>
                }
              </div>

              <div className="co-nav">
                <button className="co-btn-secondary" onClick={() => onNavigate('cart')}>
                  ← Panier
                </button>
                <button className="co-btn-primary" onClick={handleNext}>
                  Continuer <IconChevron dir="right" />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 1 : Livraison ──────────────────────────────────────── */}
          {step === 1 && (
            <div className="co-form-panel">
              <p className="co-section-label">Adresse de livraison</p>

              <div className="co-field">
                <label className="co-label">Wilaya</label>
                <select
                  ref={firstInputRef as React.RefObject<HTMLSelectElement>}
                  className={`co-select${hasErr('city') ? ' error' : isValid('city') ? ' valid' : ''}`}
                  value={form.city}
                  onChange={set('city')}
                  onBlur={() => setTouched(t => ({ ...t, city: true }))}
                >
                  <option value="">— Sélectionner votre wilaya —</option>
                  {WILAYAS.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
                {hasErr('city') && <span className="co-error">⚠ {errors.city}</span>}
              </div>

              <div className="co-field">
                <label className="co-label">Adresse complète</label>
                <input
                  className={`co-input${hasErr('address') ? ' error' : isValid('address') ? ' valid' : ''}`}
                  placeholder="N° rue, quartier, commune…"
                  value={form.address}
                  onChange={set('address')}
                  onBlur={() => setTouched(t => ({ ...t, address: true }))}
                  autoComplete="street-address"
                />
                {hasErr('address') && <span className="co-error">⚠ {errors.address}</span>}
              </div>

              {/* ✅ AJOUT : champ notes optionnel */}
              <div className="co-field">
                <label className="co-label">Notes pour le livreur <span style={{ color: 'var(--gris)', fontWeight: 300 }}>(optionnel)</span></label>
                <textarea
                  className="co-textarea"
                  placeholder="Précisions : étage, porte, horaires, point de repère…"
                  value={form.notes}
                  onChange={set('notes')}
                  maxLength={200}
                />
                <p className="co-char-counter">{form.notes.length}/200</p>
              </div>

              <div className="co-nav">
                <button className="co-btn-secondary" onClick={handleBack}>
                  ← Retour
                </button>
                <button className="co-btn-primary" onClick={handleNext}>
                  Vérifier <IconChevron dir="right" />
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2 : Confirmation ───────────────────────────────────── */}
          {step === 2 && (
            <div className="co-form-panel">
              <p className="co-section-label">Vérification avant envoi</p>

              {/* Recap identité */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gris)' }}>Identité</span>
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--or)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--ff-sans)' }}
                    onClick={() => setStep(0)}
                  >
                    <IconEdit /> Modifier
                  </button>
                </div>
                <div className="co-review-row">
                  <span className="co-review-key">Nom</span>
                  <span className="co-review-val">{form.first_name} {form.last_name}</span>
                </div>
                <div className="co-review-row">
                  <span className="co-review-key">Téléphone</span>
                  <span className="co-review-val">{form.phone}</span>
                </div>
              </div>

              {/* Recap livraison */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--gris)' }}>Livraison</span>
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--or)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'var(--ff-sans)' }}
                    onClick={() => setStep(1)}
                  >
                    <IconEdit /> Modifier
                  </button>
                </div>
                <div className="co-review-row">
                  <span className="co-review-key">Wilaya</span>
                  <span className="co-review-val">{form.city}</span>
                </div>
                <div className="co-review-row">
                  <span className="co-review-key">Adresse</span>
                  <span className="co-review-val">{form.address}</span>
                </div>
                {form.notes && (
                  <div className="co-review-row">
                    <span className="co-review-key">Notes</span>
                    <span className="co-review-val" style={{ fontFamily: 'var(--ff-sans)', fontSize: 13 }}>{form.notes}</span>
                  </div>
                )}
              </div>

              {/* Paiement */}
              <div style={{
                marginTop: 24,
                padding: 16,
                background: 'var(--rose-light)',
                borderLeft: '3px solid var(--rose-mid)',
              }}>
                <p style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--gris)', marginBottom: 4 }}>
                  Mode de paiement
                </p>
                <p style={{ fontFamily: 'var(--ff-serif)', fontSize: 18 }}>
                  🏠 Cash à la livraison
                </p>
                <p style={{ fontSize: 12, color: 'var(--gris)', marginTop: 4, lineHeight: 1.7 }}>
                  Vous payez en espèces à la réception de votre colis. Aucune carte requise.
                </p>
              </div>

              <div className="co-nav">
                <button className="co-btn-secondary" onClick={handleBack} disabled={submitting}>
                  ← Retour
                </button>
                <button
                  className="co-btn-primary"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <><IconLoader /> Traitement…</>
                  ) : (
                    <>Confirmer la commande ✦</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ── Order summary (right column) ───────────────────────────── */}
          <div className="co-summary">
            <h3 className="co-summary-title">Votre commande</h3>

            {items.map(({ product, size, quantity }) => (
              <div className="co-summary-item" key={`${product.id}-${size}`}>
                <div>
                  <div className="co-summary-item-name">{product.name}</div>
                  <div className="co-summary-item-detail">Taille {size} · Qté {quantity}</div>
                </div>
                <div className="co-summary-item-price">
                  {(product.price * quantity).toLocaleString()} DA
                </div>
              </div>
            ))}

            <div className="co-summary-total">
              <span className="co-summary-total-label">Total</span>
              <span className="co-summary-total-price">{totalPrice.toLocaleString()} DA</span>
            </div>

            <div className="co-cod-badge">
              🚚 Livraison 2-5 jours ouvrés<br />
              💵 Paiement à la réception
            </div>
          </div>

        </div>
      </div>
    </>
  );
}