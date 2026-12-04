import { Building2, FolderOpen, KeyRound, Wallet } from "lucide-react";
import { NavLink } from "react-router-dom";
import "./auth.css";
import Brand from "../global/Brand";
export default function AuthLayout({ children }) {
  return <main className="auth-page">
    <header className="auth-header">
      <Brand />
      <nav aria-label="Account navigation"><NavLink to="/login">Log in</NavLink><NavLink to="/register">Sign up</NavLink></nav>
    </header>
    <div className="auth-shell">
      <aside className="auth-story">
        <div className="auth-eyebrow"><span /> RENTAL MANAGEMENT, SIMPLIFIED</div>
        <h2>Less admin.<br />More peace of mind.</h2>
        <p>One place for your properties, rent and everything that makes a house a home.</p>
        <div className="auth-illustration" aria-hidden="true"><svg viewBox="0 0 400 215" fill="none">
          <ellipse cx="202" cy="192" rx="181" ry="16" fill="#dcd8f4" />
          <path d="M45 101 111 50l65 51v87H45z" fill="#e2def8" stroke="#afa4e4" strokeWidth="2" />
          <path d="m37 102 74-59 74 59" stroke="#6e59bd" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="165" y="30" width="121" height="160" rx="7" fill="#fff" stroke="#afa4e4" strokeWidth="2" />
          <path d="M173 29h105" stroke="#6e59bd" strokeWidth="6" strokeLinecap="round" />
          {[52,87,122].map(y => [185,221,257].map(x => <rect key={`${x}-${y}`} x={x} y={y} width="15" height="21" rx="3" fill="#cbc3f1" />))}
          <path d="M214 190v-29a11 11 0 0 1 22 0v29" fill="#7864c7" />
          <rect x="67" y="112" width="22" height="25" rx="3" fill="#fff" /><rect x="122" y="112" width="22" height="25" rx="3" fill="#fff" />
          <path d="M99 188v-31a12 12 0 0 1 24 0v31" fill="#9685d5" />
          <path d="M318 187v-53" stroke="#8d80bf" strokeWidth="4" /><ellipse cx="318" cy="123" rx="27" ry="34" fill="#c6c5e8" />
          <circle cx="340" cy="41" r="16" fill="#f4dcab" /><path d="M23 190h351" stroke="#b8addf" strokeWidth="2" strokeLinecap="round" />
        </svg></div>
        <ul className="auth-benefits"><li><Building2 size={18} />Keep properties organized</li><li><Wallet size={18} />Stay on top of rent</li><li><FolderOpen size={18} />Keep room documents close</li></ul>
        <div className="auth-story-note"><KeyRound size={16} /><span>A dedicated space for landlords and tenants.</span></div>
      </aside>
      <section className="auth-content">{children}</section>
    </div>
  </main>;
}
