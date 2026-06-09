import tenantApi from "../../api/tenantApi";
import AddTenantModal from "./AddTenantModal";
import "./TenantDetails.css";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Modal from "../global/Modal";

export default function TenantDetails(props) {
  const { houseId, roomInfo, setTenant, tenant } = props;
  const [addTentantModal, setAddTenantModal] = useState(false);
  const openAddTenantModal = () => setAddTenantModal(true);
  const closeAddTenantModal = () => setAddTenantModal(false);

  async function deleteTenant() {
    // Added confirmation window step here
    const confirmMoveOut = window.confirm(
      "ARE YOU SURE YOU WANT TO DELETE? IT WILL REMOVE ALL DATA RELATED TO THE PROPERTY",
    );

    if (!confirmMoveOut) return; // Exit if the user cancels

    try {
      const res = await tenantApi.deleteTenant(tenant._id);
      if (res.success) {
        toast.success(res.data);
        setTenant(null);
      }
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    console.log(tenant);
  });

  // Helper check to determine if tenant data is completely empty or non-existent
  const isTenantEmpty = !tenant || Object.keys(tenant).length === 0;

  return (
    <div className="tenantDetailsContainer">
      <h3>TENANT DETAIL</h3>

      <div className="tenantDetailsInnerDiv">
        <div className="tentantDetailsList">
          {isTenantEmpty ? (
            <p className="emptyText">No tenant currently</p>
          ) : (
            <div className="tenantCard">
              <div className="tenantHeader">
                <h4>
                  {tenant.firstName} {tenant.lastName}
                </h4>
                <span className="statusBadge">Active</span>
              </div>

              <div className="tenantInfo">
                <p>
                  <strong>Email:</strong> {tenant.email}
                </p>
                <p>
                  <strong>Phone:</strong> {tenant.phoneNumber}
                </p>
                <p>
                  <strong>DOB:</strong>{" "}
                  {tenant.dob
                    ? new Date(tenant.dob).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="tenantActionButtons">
          {!isTenantEmpty ? (
            <button className="dangerBtn" onClick={deleteTenant}>
              Move out
            </button>
          ) : (
            <button className="primaryBtn" onClick={openAddTenantModal}>
              Add Tenant
            </button>
          )}
        </div>

        {addTentantModal && (
          <Modal
            isOpen={addTentantModal}
            onClose={() => setAddTenantModal(false)}
            title={"ADD TENANT"}
          >
            <AddTenantModal
              setTenant={setTenant}
              houseId={houseId}
              roomInfo={roomInfo}
              closeAddTenantModal={closeAddTenantModal}
            />
          </Modal>
        )}
      </div>
    </div>
  );
}
