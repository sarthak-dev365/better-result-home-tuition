
import OfferBar from "@/components/layout/OfferBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import { SITE_NAME, SITE_URL } from "@/lib/seo";

export default function WebsiteLayout({ children }) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    email: "betterresulthometuition@gmail.com",
    telephone: "+91-70373-74833",
    description:
      "Home and online tuition support for Classes 1–12, board examinations, Commerce, JEE and NEET preparation.",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Shivalock Colony, Chakshha Nagar, Near Vidhan Sabha",
      addressLocality: "Dehradun",
      addressRegion: "Uttarakhand",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    sameAs: [],
  };

  return (
    <>
      <OfferBar />
      <Navbar />

      <main>{children}</main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
    </>
  );
}
