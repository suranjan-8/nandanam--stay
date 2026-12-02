import type { Metadata } from "next";
import { PhotoExhibition } from "@/components/website/photo-exhibition";
import { StayFooter } from "@/components/website/stay-footer";
import { StayNavigation } from "@/components/website/stay-navigation";
import styles from "@/components/website/photo-exhibition.module.css";

export const metadata: Metadata = {
  title: "Gallery | Nandanam Stay",
  description: "Explore photographs of Nandanam Stay and illustrative studies of the rooms, garden and architectural details.",
};

export default function Page() {
  return (
    <div className={styles.page} id="top" tabIndex={-1}>
      <StayNavigation appearance="gallery" />
      <main id="main" tabIndex={-1}><PhotoExhibition /></main>
      <StayFooter year={new Date().getFullYear()} />
    </div>
  );
}
