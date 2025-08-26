// src/components/Navbar.jsx
import { NavLink } from "react-router-dom";

export default function Navbar() {
  const navItems = [
    { name: "Home", to: "/" },
    { name: "Reports", to: "/reports" },
    { name: "Contractors", to: "/contractors" },
    { name: "Queries", to: "/queries" },
  ];

  return (
    <nav className="bg-gray-800 text-white px-6 py-4 shadow-md">
      <ul className="flex gap-6">
        {navItems.map((item) => (
          <li key={item.name}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `hover:text-gray-300 ${isActive ? "font-bold " : ""}`
              }
            >
              {item.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
