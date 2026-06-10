import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import auth from "../../api/auth";
import Button from "../global/Button";
import "./registerForm.css";
function RegisterForm() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [firstNameError, setFirstNameError] = useState("");
  const [firstNameTouched, setFirstNameTouched] = useState(false);

  const [lastName, setLastName] = useState("");
  const [lastNameError, setLastNameError] = useState("");
  const [lastNameTouched, setLastNameTouched] = useState(false);

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const [password, setPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [passwordError, setPasswordError] = useState([]);

  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState("");

  const [inviteCode, setInviteCode] = useState("");
  const [inviteCodeError, setInviteCodeError] = useState("");

  const [submitButtonState, setSubmitButtonState] = useState(true);

  const [successMessage, setSuccessMessage] = useState("");
  const [registerError, setRegisterError] = useState("");

  // Validate LAST NAME using useEffect
  useEffect(() => {
    let errorMessage = "";

    // Only validate if user has touched the field
    if (lastNameTouched) {
      if (!lastName.trim()) {
        errorMessage = "Last Name Cannot Be Empty";
      } else if (!/^[a-zA-Z ]*$/.test(lastName)) {
        errorMessage = "Last name cannot contain numbers or symbols";
      }
    }

    setLastNameError(errorMessage);
    updateSubmitButtonState();
  }, [lastName, lastNameTouched]);

  // Validate FIRST NAME using useEffect
  useEffect(() => {
    let errorMessage = "";

    // Only validate if user has touched the field
    if (firstNameTouched) {
      if (!firstName.trim()) {
        errorMessage = "First Name Cannot Be Empty";
      } else if (!/^[a-zA-Z ]*$/.test(firstName)) {
        errorMessage = "First name cannot contain numbers or symbols";
      }
    }

    setFirstNameError(errorMessage);
    updateSubmitButtonState();
  }, [firstName, firstNameTouched]);

  // VALIDATE EMAIL
  useEffect(() => {
    let errorMessage = "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailTouched) {
      if (!email) {
        errorMessage = "Email cannot be empty.";
      } else if (!emailRegex.test(email)) {
        errorMessage = "Please Enter a valid email";
      }

      setEmailError(errorMessage);
      updateSubmitButtonState();
    }
  }, [email, emailTouched]);

  // VALIDATE PASSWORD //
  const validatePassword = (password) => {
    // One regex to check all requirements at once
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
    return passwordRegex.test(password);
  };

  useEffect(() => {
    if (passwordTouched) {
      if (!password) {
        setPasswordError("Password is required");
      } else if (!validatePassword(password)) {
        setPasswordError(
          "Password must: be 8+ chars, have A-Z, a-z, 0-9, and a symbol",
        );
      } else {
        setPasswordError("");
      }
    }
  }, [password, passwordTouched]);

  const confirmPasswordValid = (password1, password2) => {
    return password1 === password2;
  };

  // FUNCTION TO CHECK OVERALL FORM VALIDITY
  const updateSubmitButtonState = () => {
    const isFirstNameValid = firstName.trim() && /^[a-zA-Z ]*$/.test(firstName);
    const isLastNameValid = lastName.trim() && /^[a-zA-Z ]*$/.test(lastName);
    const isEmailValid =
      email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isPasswordValid = password.trim() && validatePassword(password);
    const isConfirmPasswordValid =
      confirmPassword.trim() && confirmPasswordValid(password, confirmPassword);

    setSubmitButtonState(
      !(
        isFirstNameValid &&
        isLastNameValid &&
        isEmailValid &&
        isPasswordValid &&
        isConfirmPasswordValid
      ),
    );
  };

  // CONFIRM PASSWORD
  useEffect(() => {
    let errorMessage = "";
    if (confirmPassword !== password) {
      errorMessage = "Both password must be same";
    } else {
      errorMessage = "";
    }
    setConfirmPasswordError(errorMessage);
    updateSubmitButtonState();
  }, [confirmPassword, confirmPasswordTouched]);

  // RESET FORM
  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setInviteCode("");
    setFirstNameTouched(false);
    setLastNameTouched(false);
    setEmailTouched(false);
    setPasswordTouched(false);
    setConfirmPasswordTouched(false);
    setSubmitButtonState(true);
  };

  // HANDLE FORM SUBMIT
  async function handleSubmit(e) {
    e.preventDefault();
    console.log("Form Submitted");

    const newUser = {
      firstName: firstName,
      lastName: lastName,
      email: email,
      password: password,
      inviteCode: inviteCode.trim() || null,
    };

    try {
      const res = await auth.registerNew(newUser);
      console.log("Server response", res);
      if (res.success) {
        setSuccessMessage("REGISTRATION SUCCESSFUL");
        resetForm();

        setTimeout(() => {
          navigate("/login");
        }, 3000);
      }

      if (!res.success) {
        console.log(res.data);
        setRegisterError(res.data);
      }
    } catch (error) {
      console.log(error);
      setRegisterError(error.message);
    }
  }

  return (
    <div id="registerFormDiv">
      <h2>REGISTER</h2>
      <form action="" id="registerForm" onSubmit={handleSubmit}>
        {/* First Name */}
        <label htmlFor="firstName">First Name </label>
        <input
          type="text"
          id="firstName"
          onChange={(e) => {
            const value = e.target.value;
            setFirstName(value);
          }}
          onBlur={() => setFirstNameTouched(true)} // Mark as touched when user leaves field
          value={firstName}
          placeholder="Enter first name"
        />
        <p id="firstNameError" style={{ color: "red", minHeight: "20px" }}>
          {firstNameError}
        </p>

        {/* Last Name */}
        <label htmlFor="lastName">Last Name </label>
        <input
          type="text"
          id="lastName"
          onChange={(e) => {
            const value = e.target.value;
            setLastName(value);
          }}
          onBlur={() => setLastNameTouched(true)} // Mark as touched when user leaves field
          value={lastName}
          placeholder="Enter last name"
        />
        <p id="lastNameError" style={{ color: "red", minHeight: "20px" }}>
          {lastNameError}
        </p>

        <label htmlFor="email">Email </label>
        <input
          type="text"
          name="email"
          id="email"
          value={email}
          placeholder="Enter email"
          onChange={(e) => {
            let value = e.target.value;
            setEmail(value);
          }}
          onBlur={() => setEmailTouched(true)}
        />
        <p id="emailError" style={{ color: "red", minHeight: "20px" }}>
          {emailError}
        </p>

        <label htmlFor="password">Password </label>
        <input
          type="password"
          name="password"
          id="password"
          value={password}
          placeholder="Enter password"
          onChange={(e) => {
            let value = e.target.value;
            setPassword(value);
          }}
          onBlur={() => setPasswordTouched(true)}
        />
        <p style={{ color: "red", minHeight: "20px" }}>{passwordError}</p>

        <label htmlFor="confirmPassword">Confirm Password </label>
        <input
          type="password"
          name="confirmPassword"
          id="confirmPassword"
          value={confirmPassword}
          placeholder="Confirm password"
          onChange={(e) => {
            let value = e.target.value;
            setConfirmPassword(value);
          }}
          onBlur={() => setConfirmPasswordTouched(true)}
        />
        <p style={{ color: "red", minHeight: "20px" }}>
          {confirmPasswordError}
        </p>

        <label htmlFor="inviteCode">Invite Code (optional)</label>
        <input
          type="text"
          id="inviteCode"
          value={inviteCode}
          placeholder="Enter invite code if to register as tenant"
          onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
        />

        <Button type="submit" variant="primary">
          SUBMIT
        </Button>

        <p>{successMessage}</p>
        <p>{registerError}</p>
      </form>
    </div>
  );
}

export default RegisterForm;
