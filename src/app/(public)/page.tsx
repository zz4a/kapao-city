import { getPublicLandingData } from "@/services/public.service";
import { LandingPage } from "@/components/public/landing-page";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPublicLandingData();
  return <LandingPage initialData={data} />;
}
