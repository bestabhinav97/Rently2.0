import "./footer.css";
import logo from "../../assets/logo.png";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <img
            src={logo}
            alt="MyApp Logo"
            style={{ width: "150px", height: "150px", objectFit: "contain" }}
          />
        </div>

        <div className="footer-social">
          <h4>Follow</h4>
          <a href="#">GitHub</a>
          <a href="#">LinkedIn</a>
          <a href="#">Twitter</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} MyApp</p>
      </div>
    </footer>
  );
}
