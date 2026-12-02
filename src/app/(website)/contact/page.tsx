import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { EnquiryPreview } from "@/components/website/enquiry-preview";
import { OpenDoorScene } from "@/components/website/open-door-scene";
import { ResidenceElevationDrawing } from "@/components/website/residence-elevation";
import { StayNavigation } from "@/components/website/stay-navigation";
import { property } from "@/data/property";
import styles from "@/components/website/open-door.module.css";

export const metadata: Metadata = {
  title: "Contact | Nandanam Stay",
  description: "Find contact and location information for Nandanam Stay in Palakkad, Kerala, and try the demonstration enquiry form.",
};

export default function ContactPage() {
  return (
    <div className={styles.page} id="top" tabIndex={-1} data-contact-page="">
      <div className={styles.navigation} data-contact-nav=""><StayNavigation appearance="contact" /></div>
      <main id="main" tabIndex={-1}>
        <OpenDoorScene>
          <div className={styles.columns}>
            <section aria-labelledby="reach-title">
              <p className={styles.kicker}>Reach us</p>
              <h2 id="reach-title">Get in touch.</h2>
              <dl className={styles.reach}>
                <div><Phone aria-hidden="true" /><dt>Telephone and WhatsApp</dt><dd>Numbers awaiting owner confirmation.</dd></div>
                <div><Mail aria-hidden="true" /><dt>Email</dt><dd>Address awaiting owner confirmation.</dd></div>
                <div><MapPin aria-hidden="true" /><dt>{property.location}</dt><dd>Exact property location awaiting confirmation.</dd></div>
              </dl>
            </section>
            <section aria-labelledby="enquiry-title">
              <p className={styles.kicker}>Write to us</p>
              <h2 id="enquiry-title">Send an enquiry.</h2>
              <EnquiryPreview />
            </section>
            <section aria-labelledby="finding-title" className={styles.finding}>
              <p className={styles.kicker}>Finding Nandanam</p>
              <ResidenceElevationDrawing className={styles.study} />
              <h2 id="finding-title">Finding your way here.</h2>
              <p>Find regional travel information for Palakkad while property-specific directions are being confirmed.</p>
              <Link href="/information#location" className={styles.directions}>View location &amp; directions <ArrowRight size={19} aria-hidden="true" /></Link>
            </section>
          </div>
          <div className={styles.booking}>
            <p>Plan a stay at Nandanam.</p>
            <Link href="/booking" className={styles.action}>Book Your Stay <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <footer className={styles.closing}>
            <p>© Nandanam Stay.</p>
            <Link href="/information#privacy">Privacy &amp; Policies</Link>
            <a href="#top">Back to Top <ArrowUp size={14} aria-hidden="true" /></a>
          </footer>
        </OpenDoorScene>
      </main>
    </div>
  );
}
