import Trays from "@/components/Trays";

export const metadata = { title: "All topics" };

export default function Jobs() {
  return (
    <section className="first">
      <div className="sechead">
        <h2>What do you want to improve?</h2>
        <p>Every tool in Kitbash, grouped by what it helps you do. The number is how many tools each topic has.</p>
      </div>
      <Trays wide />
    </section>
  );
}
