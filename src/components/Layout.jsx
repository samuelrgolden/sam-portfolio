import Footer from "./Footer.jsx";
import Nav from "./Nav.jsx";
import SocialRail from "./SocialRail.jsx";

/* Every page: the bar and menu, then everything the open menu makes inert
   (the rail, the page, the footer). */
export default function Layout({ current, children }) {
  return (
    <>
      <Nav current={current} />
      <div id="content">
        <SocialRail />
        <main id="top">{children}</main>
        <Footer />
      </div>
    </>
  );
}
