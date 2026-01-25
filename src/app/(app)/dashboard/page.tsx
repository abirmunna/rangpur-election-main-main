import DistrictCard from "@/components/DistrictCard";
import { districts } from "@/lib/districts";
import { Vote } from "lucide-react";
import { getMainMap } from "@/services/map.service";
import { auth } from "@/auth";
import { MainMapSection } from "@/components/MainMapSection";

const DashboardPage = async () => {
  const [mapData, session] = await Promise.all([
    getMainMap(),
    auth()
  ]);
  const isSuperAdmin = session?.user?.role === "superadmin";

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 pb-6 pt-8 relative">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-medium mb-6">
              <Vote className="h-4 w-4" />
              <span>National Parlament Election 2026</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground">
              Rangpur Division
              <span className="block text-primary mt-2">Election Portal</span>
            </h1>
          </div>
        </div>
      </section>

      {/* Main Map Section */}
      <MainMapSection 
        mapData={mapData} 
        isSuperAdmin={isSuperAdmin}
      />

      {/* Districts Grid */}
      <section className="container mx-auto px-4 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Select a District</h2>
            <p className="mt-1 text-muted-foreground">Choose your district to view election information</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {districts.map((district, index) => (
            <DistrictCard key={district.id} district={district} index={index} />
          ))}
        </div>
      </section>
    </>
  );
};

export default DashboardPage;
