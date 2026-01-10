import React, { useEffect, useState } from "react";
import "./BackToTopBtn.css";

const BackToTopBtn: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 200);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <button className="back-to-top" onClick={scrollToTop} title="Remonter">
      ↑ Haut de page
    </button>
  );
};

export default BackToTopBtn;