import { Epilogue } from "next/font/google";
import NewHome from "../components/home21/NewHome";
import { profilePageSchema, jsonLd } from "../lib/schema";

const epilogue = Epilogue({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-epilogue", display: "swap" });

// Preview of the new portfolio homepage (branch portfolio-21st).
export default function Home() {
  return (
    <div className={epilogue.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(profilePageSchema())} />
      <NewHome />
    </div>
  );
}
