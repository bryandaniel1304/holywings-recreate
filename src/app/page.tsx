import { AppPromo } from "@/components/AppPromo";
import { Artists } from "@/components/Artists";
import { BrandIndex } from "@/components/BrandIndex";
import { Header } from "@/components/Chrome";
import { Concierge } from "@/components/Concierge";
import { Dispatch } from "@/components/Dispatch";
import { Events } from "@/components/Events";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Manifesto } from "@/components/Manifesto";
import { Ticker } from "@/components/Ticker";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Ticker />
        <Manifesto />
        <BrandIndex />
        <Events />
        <Artists />
        <AppPromo />
        <Concierge />
        <Dispatch />
      </main>
      <Footer />
    </>
  );
}
