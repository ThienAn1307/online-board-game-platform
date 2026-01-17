import HeaderNavLink from "./HeaderNavLink";

const HeaderNav = ({ links }) => {
  return (
    <nav className="hidden items-center gap-8 md:flex">
      {links.map((link) => (
        <HeaderNavLink key={link.to} to={link.to} content={link.content} />
      ))}
    </nav>
  );
};

export default HeaderNav;
