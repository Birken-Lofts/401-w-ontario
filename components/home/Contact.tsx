'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Heart, X } from 'lucide-react';
import {
  buildPlanInquiry,
  CATALOG_URL,
  formatSelectedResidences,
  requestedUnits,
  resolveSelectedUnits,
  SAVED_UNITS_STORAGE_KEY,
  type Residence,
} from '@/lib/plan-inquiry';

interface FormData {
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
}

let catalogCache: Promise<Residence[] | null> | null = null;

function loadCatalog(): Promise<Residence[] | null> {
  if (!catalogCache) {
    catalogCache = fetch(CATALOG_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => (data && Array.isArray(data.units) ? (data.units as Residence[]) : null))
      .catch(() => null)
      .then((units) => {
        if (!units) catalogCache = null;
        return units;
      });
  }
  return catalogCache;
}

function readSavedUnitsFromStorage(): string | null {
  try {
    return window.localStorage.getItem(SAVED_UNITS_STORAGE_KEY);
  } catch {
    return null;
  }
}

export default function Contact() {
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      interest: '',
      message: '',
    },
  });
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [selectedUnits, setSelectedUnits] = useState<Residence[]>([]);

  const messageEditedRef = useRef(false);
  const interestEditedRef = useRef(false);
  const lastAutoMessageRef = useRef('');

  const applySelection = useCallback(
    (nextUnits: Residence[]) => {
      setSelectedUnits(nextUnits);
      const draft = buildPlanInquiry(nextUnits);

      if (!messageEditedRef.current) {
        const currentMessage = getValues('message') ?? '';
        if (!currentMessage || currentMessage === lastAutoMessageRef.current) {
          const nextMessage = draft ? draft.message : '';
          lastAutoMessageRef.current = nextMessage;
          setValue('message', nextMessage, { shouldDirty: false });
        }
      }

      if (!interestEditedRef.current) {
        setValue('interest', draft ? draft.interest : '', { shouldDirty: false });
      }
    },
    [getValues, setValue],
  );

  useEffect(() => {
    let active = true;

    async function syncFromContext(clearWhenEmpty: boolean) {
      const numbers = requestedUnits(new URL(window.location.href), readSavedUnitsFromStorage);
      if (!numbers.length) {
        if (clearWhenEmpty) applySelection([]);
        return;
      }

      const catalog = await loadCatalog();
      if (!active || !catalog) return;

      const resolved = resolveSelectedUnits(numbers, catalog);
      if (!resolved.length) {
        if (clearWhenEmpty) applySelection([]);
        return;
      }

      applySelection(resolved);
    }

    syncFromContext(false);

    const onPopState = () => {
      syncFromContext(true);
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key !== SAVED_UNITS_STORAGE_KEY) return;
      if (new URLSearchParams(window.location.search).has('units')) return;
      syncFromContext(true);
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('storage', onStorage);
    return () => {
      active = false;
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('storage', onStorage);
    };
  }, [applySelection]);

  const removeUnit = (unitNumber: string) => {
    applySelection(selectedUnits.filter((u) => u.number !== unitNumber));
  };

  const clearAllUnits = () => {
    applySelection([]);
  };

  const interestField = register('interest', {
    onChange: () => {
      interestEditedRef.current = true;
    },
  });

  const messageField = register('message', {
    onChange: (event) => {
      const value = (event.target as HTMLTextAreaElement).value;
      if (value !== lastAutoMessageRef.current) {
        messageEditedRef.current = true;
      }
    },
  });

  const onSubmit = async (data: FormData) => {
    const unitNumbers = selectedUnits.map((u) => u.number);
    const payload = unitNumbers.length
      ? {
          ...data,
          selectedUnits: unitNumbers,
          'Selected Residences': formatSelectedResidences(unitNumbers),
        }
      : data;

    try {
      const res = await fetch('https://formspree.io/f/xqeyrene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      setStatus(res.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-band section-shell">
        <div>
          <h2>Contact us</h2>
          <p className="contact-blurb">
            Interested in Birken Lofts? Tell us a bit about what you&rsquo;re looking for and
            we&rsquo;ll be in touch within a business day.
          </p>
          <p className="contact-address">
            401 W. Ontario Street
            <br />
            Chicago, IL 60654
          </p>
        </div>
        {status === 'success' ? (
          <p className="form-success">
            Thank you — your message is on its way. We&rsquo;ll be in touch within a business day.
          </p>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                className="input"
                type="text"
                placeholder="Your name"
                {...register('name', { required: true })}
              />
            </div>
            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                className="input"
                type="email"
                placeholder="you@email.com"
                {...register('email', { required: true, pattern: /^\S+@\S+\.\S+$/ })}
              />
            </div>
            <div className="field">
              <label htmlFor="contact-phone">Phone</label>
              <input
                id="contact-phone"
                className="input"
                type="tel"
                placeholder="(312) 555-0100"
                {...register('phone')}
              />
            </div>
            <div className="field">
              <label htmlFor="contact-interest">Interested in</label>
              <select id="contact-interest" className="input" {...interestField}>
                <option value="" disabled>
                  Select a residence
                </option>
                <option value="Studio">Studio</option>
                <option value="One bedroom">One bedroom</option>
                <option value="Duplex">Duplex</option>
                <option value="Two bedroom">Two bedroom</option>
                <option value="Not sure yet">Not sure yet</option>
              </select>
            </div>
            {selectedUnits.length > 0 && (
              <div className="field full selected-residences">
                <div className="selected-residences-header">
                  <span id="selected-residences-label" className="selected-residences-label">
                    Your Selected Residences
                  </span>
                  <button
                    type="button"
                    className="selected-residences-clear"
                    onClick={clearAllUnits}
                  >
                    Clear all
                  </button>
                </div>
                <div
                  className="selected-residences-list"
                  role="list"
                  aria-labelledby="selected-residences-label"
                >
                  {selectedUnits.map((unit) => (
                    <span key={unit.number} className="unit-tag" role="listitem">
                      <Heart
                        className="unit-tag-heart"
                        size={12}
                        fill="currentColor"
                        aria-hidden="true"
                      />
                      <span>Unit {unit.number}</span>
                      <button
                        type="button"
                        className="unit-tag-remove"
                        onClick={() => removeUnit(unit.number)}
                        aria-label={`Remove Unit ${unit.number}`}
                      >
                        <X size={13} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="field full">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                className="input"
                placeholder="Your message"
                {...messageField}
              />
            </div>
            {(errors.name || errors.email) && (
              <p className="form-error">Please add your name and email so we can reach you.</p>
            )}
            {status === 'error' && (
              <p className="form-error">
                Something went wrong sending your message — please try again in a moment.
              </p>
            )}
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
