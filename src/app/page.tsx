import { Hero } from "@/components/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhyChoose } from "@/components/home/why-choose";
import { FeaturedMenu } from "@/components/menu/featured-menu";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedMenu />
      <CategoryGrid />
      <WhyChoose />
      <HowItWorks />
    </>
  );
}
