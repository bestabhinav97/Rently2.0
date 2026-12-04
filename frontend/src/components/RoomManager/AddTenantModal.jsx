import { useState } from "react";
import "./AddTenantModal.css";
import tenantApi from "../../api/tenantApi";
import { toast } from "react-toastify";

function AddTenantModal({ closeAddTenantModal, roomInfo, houseId, setTenant }) {
  const [tenantFirstName, setTenantFirstName] = useState("");
  const [tenantLastName, setTenantLastName] = useState("");
  const [tenantEmail, setTenantEmail] = useState("");
  const [tenantPhoneNumber, setTenantPhoneNumber] = useState("");
  const [tenantDOB, setTenantDOB] = useState("");
  const [tenantMoveInDate, setTenantMoveInDate] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const { _id } = roomInfo;


  const validate = () => {
    const newErrors = {};

    if (!tenantFirstName) newErrors.firstName = "First name is required";
    else if (/[^\p{L}\p{M} '-]/u.test(tenantFirstName))
      newErrors.firstName = "First name can only contain letters";

    if (!tenantLastName) newErrors.lastName = "Last name is required";
    else if (/[^\p{L}\p{M} '-]/u.test(tenantLastName))
      newErrors.lastName = "Last name can only contain letters";

    if (!tenantEmail) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(tenantEmail))
      newErrors.email = "Email is invalid";

    if (!tenantPhoneNumber) newErrors.phone = "Phone number is required";
    else if (!/^\+?\d{7,15}$/.test(tenantPhoneNumber))
      newErrors.phone = "Phone number is invalid";

    if (!tenantDOB) newErrors.dob = "Date of birth is required";

    if (!tenantMoveInDate) newErrors.moveInDate = "Move in date is required";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      const newTenant = {
        firstName: tenantFirstName,
        lastName: tenantLastName,
        email: tenantEmail,
        phone: tenantPhoneNumber,
        dob: tenantDOB,
        moveInDate: tenantMoveInDate,
        _id,
        houseId,
      };

      setBusy(true);
      try {
        const res = await tenantApi.createTenant(newTenant);
        if (res.success) {
          toast.success("TENANT ADDED SUCCESSFULLY");
          setTenant(res.data);
          closeAddTenantModal(); // Only close on a completely successful API write
        } else {
          toast.error(res.message || "Failed to create tenant");
        }
      } catch (error) {
        console.error(error);
        toast.error("An error occurred. Please try again.");
      } finally { setBusy(false); }
    }
  };

  const handleInputChange = (setter, fieldName) => (e) => {
    setter(e.target.value);
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  return (
    /* FIXED: Removed duplicate overlay background & manual duplicate headers
      so it slots perfectly inside your layout wrapper <Modal>
    */
    <div className="add-tenant-form-wrapper">
      <div className="addTenantModalBody">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="tenantFirstName">First Name: </label>
            <input
              type="text"
              id="tenantFirstName"
              name="firstName"
              className="tenantFirstName"
              value={tenantFirstName}
              onChange={handleInputChange(setTenantFirstName, "firstName")}
              required
            />
            {errors.firstName && (
              <p className="error tenantFirstNameError">{errors.firstName}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tenantLastName">Last Name: </label>
            <input
              type="text"
              id="tenantLastName"
              name="lastName"
              className="tenantLastName"
              value={tenantLastName}
              onChange={handleInputChange(setTenantLastName, "lastName")}
              required
            />
            {errors.lastName && (
              <p className="error tenantLastNameError">{errors.lastName}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tenantEmail">Email: </label>
            <input
              type="email"
              id="tenantEmail"
              name="email"
              className="tenantEmail"
              value={tenantEmail}
              onChange={handleInputChange(setTenantEmail, "email")}
              required
            />
            {errors.email && (
              <p className="error tenantEmailError">{errors.email}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tenantPhoneNumber">Phone Number: </label>
            <input
              type="tel"
              id="tenantPhoneNumber"
              name="phone"
              className="tenantPhoneNumber"
              value={tenantPhoneNumber}
              onChange={handleInputChange(setTenantPhoneNumber, "phone")}
              required
            />
            {errors.phone && (
              <p className="error tenantPhoneNumberError">{errors.phone}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tenantDOB">Date of Birth: </label>
            <input
              type="date"
              id="tenantDOB"
              name="dob"
              className="tenantDOB"
              value={tenantDOB}
              onChange={handleInputChange(setTenantDOB, "dob")}
              required
            />
            {errors.dob && <p className="error tenantDOBError">{errors.dob}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="tenantMoveInDate">Move In Date: </label>
            <input
              type="date"
              id="tenantMoveInDate"
              name="moveInDate"
              className="tenantMoveInDate"
              value={tenantMoveInDate}
              onChange={handleInputChange(setTenantMoveInDate, "moveInDate")}
              required
            />
            {errors.moveInDate && (
              <p className="error tenantMoveInDateError">{errors.moveInDate}</p>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={busy}>
            SUBMIT
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddTenantModal;
