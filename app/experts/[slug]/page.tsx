import ExpertProfileClient from "./ExpertProfileClient";

export default async function ExpertProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ExpertProfileClient slug={slug} />;
}
