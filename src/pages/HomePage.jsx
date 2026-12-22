
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLive } from '../hooks/useLive.js';
import { api } from '../lib/api.js';
import { rs } from '../lib/format.js';

const highlights = [
  {
    icon: '✦',
    title: 'Made for sharing',
    copy: 'Bring everyone to the table and make a meal of it.',
  },
  {
    icon: '♨',
    title: 'Comfort on every plate',
    copy: 'Explore familiar favourites and discover something new.',
  },
  {
    icon: '⌁',
    title: 'Order at your table',
    copy: 'Scan the table QR code, browse the menu and send your order.',
  },
];

const gallery = [
  ['A table worth gathering around', 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=900&auto=format&fit=crop&q=85'],
  ['Fresh from the grill', 'https://images.unsplash.com/photo-1544025162-d76694265947?w=900&auto=format&fit=crop&q=85'],
  ['A little something sweet', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=900&auto=format&fit=crop&q=85'],
];

const dishImages = {
  'Chicken Malai Boti':
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS1UgsoGM2fLKBwvKTACMsTucOnDYmjLAPgW1pxnay1zQ&s=10',
  'Seekh Kabab':
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSv8TCU3jBtdsKSR2QXzBvzX5j9MrXyedXZxzu4g95Vg&s=10',
  'Samosa Chaat':
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXcJkCj9A_3orq9HbFFkPGkgPkOPclLTE2MODPfy-iNQ&s=10',
};

/* CONTACT US SECTION */

function ContactSection() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: 'General enquiry',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [success, setSuccess] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setNotice('');
    setSuccess(false);

    try {
      await api.createContactMessage({
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      });

      setSuccess(true);
      setNotice('Thank you! Your message has been sent successfully.');

      setForm({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        subject: 'General enquiry',
        message: '',
      });
    } catch (error) {
      setNotice(error.message || 'Could not send your message. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="contact-section" id="contact">
      <div className="contact-container">
        <div className="contact-heading">
          <span className="contact-kicker">✦ GET IN TOUCH ✦</span>

          <h2>
            Let's start a <em>conversation.</em>
          </h2>

          <p>
            Questions, feedback or a special request?
            We would love to hear from you.
          </p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="contact-fields">
            <label>
              First Name <span>*</span>
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
                minLength={2}
                maxLength={60}
                required
              />
            </label>

            <label>
              Last Name <span>*</span>
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
                minLength={2}
                maxLength={60}
                required
              />
            </label>

            <label>
              Email Address <span>*</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="example@email.com"
                maxLength={120}
                required
              />
            </label>

            <label>
              Phone Number <span>*</span>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+92 300 1234567"
                minLength={7}
                maxLength={25}
                required
              />
            </label>

            <label className="contact-full">
              Subject
              <select
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
              >
                <option value="General enquiry">General enquiry</option>
                <option value="Reservation">Reservation</option>
                <option value="Food feedback">Food feedback</option>
                <option value="Complaint">Complaint</option>
                <option value="Catering">Catering</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="contact-full">
              Your Message <span>*</span>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us how we can help..."
                rows={5}
                minLength={5}
                maxLength={2000}
                required
              />
            </label>
          </div>

          <div className="contact-submit-row">
            <p>* Required fields</p>

            <button type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Message'}
              {!loading && <span> ↗</span>}
            </button>
          </div>

          {notice && (
            <p
              className={`contact-notice ${success ? 'success' : 'error'}`}
              role="status"
            >
              {notice}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

/* HOMEPAGE */

export default function HomePage() {
  const { data } = useLive(api.menu, ['menu', 'settings']);
  const featured = (data?.items ?? []).filter((item) => item.avail).slice(0, 3);

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-shade" />

        <div className="home-shell home-hero-content">
          <span className="eyebrow">
            <i /> GOOD FOOD. GOOD COMPANY.
          </span>

          <h1>
            Gather around<br />
            <em>something delicious.</em>
          </h1>

          <p>
            A welcoming table, comforting favourites and a menu made for sharing.
            Your Dastarkhwan experience starts here.
          </p>

          <div className="home-actions">
            <Link className="home-btn home-btn-light" to="/table/1">
              Explore the menu <span>↗</span>
            </Link>

            <a className="home-text-link" href="#our-story">
              Discover Dastarkhwan <span>↓</span>
            </a>
          </div>

          <div className="home-hero-note">
            <span>01</span>
            <span>THE ART OF A SHARED MEAL</span>
            <span className="note-line" />
          </div>
        </div>

        <div className="home-hero-stamp" aria-hidden="true">
          <span>THE</span>
          <b>DASTARKHWAN</b>
          <span>TABLE & TASTE</span>
        </div>
      </section>

      <section className="home-intro home-shell" id="our-story">
        <div className="home-section-kicker">
          A PLACE AT THE TABLE <span>✳</span>
        </div>

        <div className="home-intro-grid">
          <h2>
            Food brings us<br />
            <em>closer together.</em>
          </h2>

          <div className="home-intro-copy">
            <p>
              Dastarkhwan is about the moments that happen around a meal —
              familiar flavours, generous plates and time well spent with
              the people who matter.
            </p>

            <Link className="home-underlink" to="/table/1">
              Take a look at our menu <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="home-menu-section">
        <div className="home-shell">
          <div className="home-section-head">
            <div>
              <div className="home-section-kicker">
                FROM OUR MENU <span>✳</span>
              </div>
              <h2>
                Made to be <em>enjoyed.</em>
              </h2>
            </div>

            <Link className="home-underlink" to="/table/1">
              View full menu <span>→</span>
            </Link>
          </div>

          {featured.length ? (
            <div className="home-dish-grid">
              {featured.map((item, index) => (
                <Link className="home-dish-card" to="/table/1" key={item.id}>
                  <div className="home-dish-photo">
                    <img
                      className="home-dish-thumb"
                      src={dishImages[item.name] || item.image || item.imageUrl || item.photo || ''}
                      alt={item.name}
                    />
                    <span className="home-dish-number">0{index + 1}</span>
                    <span className="home-dish-arrow">↗</span>
                  </div>

                  <div className="home-dish-meta">
                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.desc || 'A Dastarkhwan favourite'}</p>
                    </div>
                    <strong>{rs(item.price)}</strong>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="home-menu-empty">
              <p>Our menu is being prepared.</p>
              <Link className="home-underlink" to="/table/1">
                Open the menu <span>→</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="home-values home-shell">
        <div className="home-values-heading">
          <div className="home-section-kicker">
            THE DASTARKHWAN FEELING <span>✳</span>
          </div>
          <h2>
            More than a meal.<br />
            <em>A moment together.</em>
          </h2>
        </div>

        <div className="home-value-list">
          {highlights.map((item, index) => (
            <article className="home-value" key={item.title}>
              <span className="home-value-index">0{index + 1}</span>
              <span className="home-value-icon">{item.icon}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-gallery-section">
        <div className="home-shell">
          <div className="home-section-kicker">
            A TASTE OF THE EXPERIENCE <span>✳</span>
          </div>

          <div className="home-gallery-grid">
            {gallery.map(([label, src], index) => (
              <figure
                className={`home-gallery-card gallery-${index + 1}`}
                key={label}
              >
                <img src={src} alt={label} loading="lazy" />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />

      <section className="home-cta home-shell">
        <div>
          <div className="home-section-kicker">
            YOUR TABLE IS WAITING <span>✳</span>
          </div>

          <h2>
            Come hungry.<br />
            <em>Leave happy.</em>
          </h2>

          <p>Browse the menu and place your order right from your table.</p>
        </div>

        <Link className="home-btn home-btn-dark" to="/table/1">
          Start with the menu <span>↗</span>
        </Link>
      </section>

      <footer className="home-footer">
        <div className="home-shell home-footer-inner">
          <div>
            <div className="home-footer-brand">
              Dastarkhwan<span>.</span>
            </div>
            <p>Good food. Good company. Always a place for you.</p>
          </div>

          <div className="home-footer-links">
            <Link to="/table/1">Menu</Link>
            <Link to="/qr">Table QR</Link>
            <a href="#our-story">Our story</a>
            <a href="#contact">Contact us</a>
          </div>

          <span className="home-copyright">
            © {new Date().getFullYear()} Dastarkhwan
          </span>
        </div>
      </footer>
    </div>
  );
}
