import { ui } from "@adamjanicki/ui";
import Footer from "src/components/Footer";
import Nav from "src/components/Nav";
import Scorecard from "src/components/Scorecard";

export default function App() {
  return (
    <>
      <Nav />
      <ui.main vfx={{ paddingX: "s" }}>
        <Scorecard />
      </ui.main>
      <Footer />
    </>
  );
}
