import Trays from "@/components/Trays";

export const metadata = { title: "All jobs" };

export default function Jobs() {
  return (
    <section className="first">
      <div className="sechead">
        <h2>What do you want to improve?</h2>
        <p>Every tool in the kit, sorted by the job it does for you.</p>
      </div>
      <Trays wide />
    </section>
  );
}
