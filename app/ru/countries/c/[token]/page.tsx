import type { Viewport } from "next";
import { SharedCardPage, sharedCardMetadata } from "@/components/countries/SharedCard";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1D4E9E" };

type Props = { params: { token: string } };

export const generateMetadata = (props: Props) => sharedCardMetadata(props, "ru");

export default function Page({ params }: Props) {
  return <SharedCardPage params={params} lang="ru" />;
}
