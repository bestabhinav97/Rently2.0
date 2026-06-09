import ad from "../../assets/add.png";
import "./loginAd.css";

function LoginAd(props) {
  return (
    <div className="loginAd">
      <img src={ad} alt="" />
      <span>
        <p>TRACK YOUR</p>
      </span>
      <span>
        <p>RENT</p>
      </span>
      <span>EFFORTLESSLY</span>
    </div>
  );
}

export default LoginAd;
