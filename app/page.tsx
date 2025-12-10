import MedicalHeroSection from "@/components/About";
import BannerCarousel from "@/components/Banner";
import { BestSellingProducts } from "@/components/bestseller";
import ContactUs from "@/components/ContactUs";
import FAQPage from "@/components/FaqAccordion";
import Hero from "@/components/Hero";
import ValueDealsAnimated from "@/components/Newarrival";
import ShopByBrand from "@/components/shopbybrand";
import HeaderCategoryPage from "@/components/shopbycategory";
import TopProducts from "@/components/TopProducts";
import TrustBadges from "@/components/TrustBadges";
import OurVisionSection from "@/components/Vision";

export default function Home() {
  return (
    <>
      <Hero />
      <HeaderCategoryPage />
      <BannerCarousel />
      <ValueDealsAnimated />
      <TopProducts />
      <BestSellingProducts />
      <ShopByBrand />
      <MedicalHeroSection />
      <OurVisionSection />
      <FAQPage />
    </>
  );
}
