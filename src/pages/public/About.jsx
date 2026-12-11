
import { Link } from "react-router-dom";
import {
  ArrowRight,
  HeartHandshake,
  ShieldCheck,
  Activity,
  UsersRound,
  Building2,
  ClipboardCheck,
  HeartPulse
} from "lucide-react";
import styles from "./About.module.css";

const features = [
  {
    icon: UsersRound,
    title: "Donor Community",
    description:
      "Donors can create profiles, manage availability and receive relevant blood request notifications."
  },
  {
    icon: Building2,
    title: "Verified Hospitals",
    description:
      "Hospitals can submit licence documents and coordinate blood requests after administrator approval."
  },
  {
    icon: Activity,
    title: "Smart Matching",
    description:
      "The portal ranks potential donor matches using configured software rules and request information."
  },
  {
    icon: ShieldCheck,
    title: "Privacy First",
    description:
      "Donor contact information is protected and shared with the requesting hospital only after match acceptance."
  }
];

const steps = [
  {
    number: "01",
    title: "Register",
    description:
      "Donors and hospitals create accounts using their respective registration forms."
  },
  {
    number: "02",
    title: "Verify",
    description:
      "Hospital accounts submit their licence for administrator review and approval."
  },
  {
    number: "03",
    title: "Match",
    description:
      "Approved hospitals create requests and the portal identifies and ranks potential donors."
  },
  {
    number: "04",
    title: "Coordinate",
    description:
      "Donors can respond to matches, while hospitals manage the coordination and donation records."
  }
];

export default function About() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            ABOUT OUR PLATFORM
          </span>

          <h1>
            Bringing donors and hospitals
            <span> together when it matters.</span>
          </h1>

          <p>
            DonorNexa is a smart emergency blood-donor coordination
            portal designed to make communication between volunteer
            donors and verified hospitals more organized, accessible
            and privacy-conscious.
          </p>

          <div className={styles.heroActions}>
            <Link to="/emergencies" className={styles.primaryButton}>
              Explore emergencies <ArrowRight size={17} />
            </Link>

            <Link to="/register" className={styles.secondaryButton}>
              Join DonorNexa
            </Link>
          </div>
        </div>

        <div className={styles.heroImage}>
          <img
            src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1100&q=85"
            alt="Blood donation supplies in a medical setting"
          />

          <div className={styles.imageLabel}>
            <HeartHandshake size={25} />
            <div>
              <strong>One connected community</strong>
              <span>Supporting organized donor coordination</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.intro}>
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>WHO WE ARE</span>
          <h2>Making blood request coordination easier</h2>
          <p>
            Finding and coordinating potential donors during an
            emergency can be difficult. DonorNexa provides a
            centralized digital platform where donors and verified
            hospitals can connect through structured workflows.
          </p>
        </div>

        <div className={styles.introHighlight}>
          <div className={styles.highlightIcon}>
            <HeartPulse size={30} />
          </div>
          <h3>Our purpose</h3>
          <p>
            To support timely communication, organized request
            management and responsible donor coordination through
            technology.
          </p>
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.sectionTitle}>
          <span className={styles.eyebrow}>WHAT WE PROVIDE</span>
          <h2>One portal, connected workflows</h2>
          <p>
            Dedicated features help each type of user manage their
            responsibilities.
          </p>
        </div>

        <div className={styles.featureGrid}>
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article className={styles.featureCard} key={feature.title}>
                <div className={styles.featureIcon}>
                  <Icon size={25} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.workflow}>
        <div className={styles.sectionTitle}>
          <span className={styles.eyebrow}>HOW IT WORKS</span>
          <h2>From registration to coordination</h2>
          <p>
            A structured process helps users manage blood requests
            and donor responses.
          </p>
        </div>

        <div className={styles.steps}>
          {steps.map((step) => (
            <article className={styles.step} key={step.number}>
              <span className={styles.stepNumber}>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.bottomCta}>
        <div>
          <span className={styles.eyebrow}>BE PART OF THE COMMUNITY</span>
          <h2>Help make donor coordination more organized.</h2>
          <p>
            Register on DonorNexa and explore the platform.
          </p>
        </div>

        <Link to="/register">
          Get Started <ArrowRight size={17} />
        </Link>
      </section>
    </div>
  );
}
