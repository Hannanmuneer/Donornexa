
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Headset,
  Building2,
  FileCheck2,
  MessageCircle,
  Mail,
  Send,
  User,
  AtSign,
  ChevronDown,
  CircleHelp,
  HeartHandshake
} from "lucide-react";

import styles from "./Contact.module.css";

const SUPPORT_EMAIL = "ayeshajameel765@gmail.com";

const supportOptions = [
  {
    icon: Headset,
    title: "Account Support",
    description:
      "Get help with login issues, account access and donor profile questions."
  },
  {
    icon: Building2,
    title: "Hospital Registration",
    description:
      "Find guidance about hospital registration and using the hospital portal."
  },
  {
    icon: FileCheck2,
    title: "Licence Verification",
    description:
      "Get information about submitting hospital licence documents and verification."
  },
  {
    icon: MessageCircle,
    title: "General Enquiries",
    description:
      "Contact us with questions, suggestions or feedback about DonorNexa."
  }
];


const faqs = [
  {
    question: "How can I register as a blood donor?",
    answer:
      "Open the Register page, select Donor, and complete your account and donor profile details. After registration, you can access your donor dashboard."
  },
  {
    question: "How can a hospital submit a blood request?",
    answer:
      "Hospitals must register, complete their profile and submit a valid licence document. Once the administrator verifies the hospital, it can create and manage blood requests."
  },
  {
    question: "When can a hospital view donor contact details?",
    answer:
      "Donor contact details remain private by default. The requesting hospital can view them only after the donor accepts the match, according to the portal's access rules."
  },
  {
    question: "Does DonorNexa confirm medical eligibility?",
    answer:
      "No. Donor matching and eligibility checks are preliminary software filters. Qualified hospital and blood-bank professionals must independently assess medical suitability and make transfusion decisions."
  }
];


export default function Contact() {
  const [openFaq, setOpenFaq] = useState(0);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const subject = encodeURIComponent(formData.subject.trim());

    const body = encodeURIComponent(
      `Name: ${formData.name.trim()}\n` +
      `Email: ${formData.email.trim()}\n\n` +
      `Message:\n${formData.message.trim()}`
    );

    window.location.href =
      `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const toggleFaq = (index) => {
    setOpenFaq((current) => (current === index ? null : index));
  };

  return (
    <main className={styles.page}>

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>CONTACT DONORNEXA</span>

          <h1>
            We're here
            <span> to help you.</span>
          </h1>

          <p>
            Have a question about your account, hospital registration
            or the DonorNexa platform? Get in touch with us.
            We're happy to hear from you.
          </p>

          <div className={styles.heroActions}>
            <a href="#contact-form" className={styles.primaryButton}>
              Send a message
              <ArrowRight size={17} />
            </a>

            <a href="#faqs" className={styles.secondaryButton}>
              Browse FAQs
            </a>
          </div>

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className={styles.heroEmail}
          >
            <span className={styles.emailIcon}>
              <Mail size={19} />
            </span>

            <span>
              <small>EMAIL OUR TEAM</small>
              <strong>{SUPPORT_EMAIL}</strong>
            </span>
          </a>
        </div>

        <div className={styles.heroVisual}>
          <img
            src="https://images.unsplash.com/photo-1590650153855-d9e808231d41?auto=format&fit=crop&w=1100&q=85"
            alt="Customer support professional wearing a headset"
            loading="eager"
          />

          <div className={styles.heroImageOverlay} />

          <div className={styles.heroImageCard}>
            <span className={styles.heroImageIcon}>
              <HeartHandshake size={22} />
            </span>

            <span>
              <strong>Let's talk</strong>
              <small>We're happy to hear from you</small>
            </span>
          </div>
        </div>
      </section>

      {/* SUPPORT OPTIONS */}
      <section className={styles.supportSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>HOW CAN WE HELP?</span>
          <h2>How can we assist you?</h2>
          <p>
            Choose a topic or send us your question directly.
          </p>
        </div>

        <div className={styles.supportGrid}>
          {supportOptions.map((option) => {
            const Icon = option.icon;

            return (
              <a
                href="#contact-form"
                className={styles.supportCard}
                key={option.title}
              >
                <span className={styles.supportIcon}>
                  <Icon size={23} strokeWidth={1.8} />
                </span>

                <h3>{option.title}</h3>
                <p>{option.description}</p>

                <span className={styles.cardLink}>
                  Contact us
                  <ArrowRight size={15} />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className={styles.contactSection} id="contact-form">
        <div className={styles.contactInfo}>
          <span className={styles.eyebrow}>GET IN TOUCH</span>

          <h2>
            Send us your
            <span> message.</span>
          </h2>

          <p>
            Complete the form with your question or feedback.
            Your default email application will open with your
            message prepared for our support email address.
          </p>

          <div className={styles.contactEmailCard}>
            <span className={styles.contactEmailIcon}>
              <Mail size={22} />
            </span>

            <span>
              <small>OUR EMAIL ADDRESS</small>
              <a href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            </span>
          </div>
        </div>

        <form
          className={styles.contactForm}
          onSubmit={handleSubmit}
        >
          <div className={styles.formHeading}>
            <h3>Write to us</h3>
            <p>Fill in the details below.</p>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="contact-name">Your name</label>

              <div className={styles.inputWrapper}>
                <User size={17} />

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={80}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="contact-email">Email address</label>

              <div className={styles.inputWrapper}>
                <AtSign size={17} />

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={120}
                  autoComplete="email"
                  required
                />
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="contact-subject">Subject</label>

            <input
              id="contact-subject"
              type="text"
              name="subject"
              placeholder="What is your message about?"
              value={formData.subject}
              onChange={handleChange}
              maxLength={120}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="contact-message">Your message</label>

            <textarea
              id="contact-message"
              name="message"
              placeholder="Write your message here..."
              value={formData.message}
              onChange={handleChange}
              rows={5}
              maxLength={2000}
              required
            />

            <span className={styles.characterCount}>
              {formData.message.length}/2000
            </span>
          </div>

          <button type="submit" className={styles.submitButton}>
            Prepare email
            <Send size={16} />
          </button>

          <p className={styles.formFootnote}>
            Your email application will open so you can review and send your message.
          </p>
        </form>
      </section>

      {/* FAQ */}
      <section className={styles.faqSection} id="faqs">
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</span>
          <h2>Common questions</h2>
          <p>
            Helpful answers about using the DonorNexa platform.
          </p>
        </div>

        <div className={styles.faqList}>
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <article
                className={`${styles.faqItem} ${
                  isOpen ? styles.faqItemOpen : ""
                }`}
                key={faq.question}
              >
                <button
                  type="button"
                  className={styles.faqQuestion}
                  onClick={() => toggleFaq(index)}
                  aria-expanded={isOpen}
                  aria-controls={`contact-faq-${index}`}
                >
                  <span className={styles.faqNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className={styles.questionText}>
                    {faq.question}
                  </span>

                  <ChevronDown
                    size={19}
                    className={styles.faqArrow}
                  />
                </button>

                {isOpen && (
                  <div
                    className={styles.faqAnswer}
                    id={`contact-faq-${index}`}
                  >
                    <p>{faq.answer}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className={styles.bottomCta}>
        <span className={styles.bottomCtaIcon}>
          <CircleHelp size={25} />
        </span>

        <div className={styles.bottomCtaText}>
          <h3>Looking for active blood requests?</h3>
          <p>
            Visit the public emergency board to explore requests
            shared by verified hospitals.
          </p>
        </div>

        <Link to="/emergencies" className={styles.bottomCtaButton}>
          View emergencies
          <ArrowRight size={16} />
        </Link>
      </section>

      <p className={styles.disclaimer}>
        DonorNexa is a coordination platform. Medical suitability
        and transfusion decisions must be assessed by qualified
        healthcare professionals.
      </p>

    </main>
  );
}
