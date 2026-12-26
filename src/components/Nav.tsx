import "src/css/nav.css";

import {
  Icon,
  ui,
  UnstyledLink,
  useMediaQuery,
  useScroll,
} from "@adamjanicki/ui";
import { architect } from "@adamjanicki/ui/icons";

export default function Nav() {
  const compact = useMediaQuery({ query: "(max-width: 820px)" });
  const { scrollY } = useScroll();
  const scrolled = scrollY >= 120;

  return (
    <ui.nav
      vfx={{
        axis: "x",
        pos: "fixed",
        width: "full",
        z: "nav",
        paddingX: compact ? "xl" : "xxl",
        paddingY: scrolled ? "s" : "m",
        backgroundColor: scrolled ? "default" : "transparent",
        shadow: scrolled ? "floating" : "none",
      }}
    >
      <UnstyledLink
        vfx={{ axis: "x", align: "center" }}
        to="#root"
        aria-label="Back to top"
      >
        <Icon icon={architect} size="l" />
      </UnstyledLink>
    </ui.nav>
  );
}
