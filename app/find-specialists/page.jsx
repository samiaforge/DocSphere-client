
import SpecialistSearch from "@/components/specialist-search";

const departments = [
  "Cardiology",
  "Dermatology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Medicine",
];

export default function FindSpecialistsPage() {
  return (
    <main className="min-h-screen bg-white">
      <SpecialistSearch departments={departments} />
    </main>
  );
}
