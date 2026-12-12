import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { CategoryGrid } from "@/components/home/category-grid";
import { HowItWorks } from "@/components/home/how-it-works";
import { WhyChoose } from "@/components/home/why-choose";
import { FeaturedMenu } from "@/components/menu/featured-menu";

/**
 * The title and description come from the root layout; a page-level title
 * would be run through the `%s · PizzaHub` template and repeat the brand.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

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
