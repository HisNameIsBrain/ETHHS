import EthubIntro from "@/components/EthubIntro";
import ServiceDashboard from "@/components/ServiceDashboard";
import MainNavbar from "@/app/dashboard/_components/main-navbar";

export default function HomePage() {
  return (
    <>
      <MainNavbar />
      <EthubIntro>
        <ServiceDashboard />
      </EthubIntro>
    </>
  );
}
