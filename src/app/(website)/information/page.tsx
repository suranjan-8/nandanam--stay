import type { Metadata } from "next";
import Image from "next/image";
import { GuestHandbook } from "@/components/website/guest-handbook";
import { ResidenceElevationDrawing } from "@/components/website/residence-elevation";
import { StayFooter } from "@/components/website/stay-footer";
import { StayNavigation } from "@/components/website/stay-navigation";
import styles from "@/components/website/guest-handbook.module.css";

export const metadata: Metadata = {
  title: "Information & Policies | Nandanam Stay",
  description: "The Nandanam Stay guest handbook covers arrival, booking, house guidelines and information about the website preview.",
};

export default function InformationPage() {
  return (
    <div id="top" tabIndex={-1} className={styles.page}>
      <div className={styles.spread} data-handbook="">
        <div className={styles.photo}>
          <Image data-handbook-photo="" src="/images/illustrative/handbook/verandah-study.webp" width={680} height={1360}
            sizes="(max-width: 740px) 145px, (max-width: 1050px) 200px, 26vw" alt=""
            loading="eager" />
        </div>
        <div className={styles.navigation}><StayNavigation appearance="information" /></div>
        <main className={styles.panel} id="main" tabIndex={-1} aria-labelledby="handbook-title">
          <GuestHandbook illustration={<ResidenceElevationDrawing />} />
          <div className={styles.trim} aria-hidden="true">
            <svg width="100%" height="13">
              <defs><pattern id="handbook-timber-edge" width="34" height="13" patternUnits="userSpaceOnUse">
                <path d="M0 1h34M0 12h34M0 6.5 8.5 2l8.5 4.5L8.5 11ZM17 6.5 25.5 2 34 6.5 25.5 11Z" />
                <path d="m6 6.5 2.5-2 2.5 2-2.5 2Zm17 0 2.5-2 2.5 2-2.5 2Z" />
              </pattern></defs>
              <rect width="100%" height="13" fill="url(#handbook-timber-edge)" />
            </svg>
          </div>
          <p className={styles.credit}>Illustrative verandah scene · Conceptual front elevation</p>
        </main>
      </div>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}
