import { useState } from "react";
import "./LivingWIth.css";
import { Users } from "lucide-react";
import tenantApi from "../../api/tenantApi";
import { toast } from "react-toastify";

function LivingWith(props) {
  const { tenant, setTenant } = props;
  const [member, setMember] = useState("");
  const members = tenant.livingWith || [];
  const [isProcessing, setIsProcessing] = useState(false); // Prevents rapid double-clicks


  const handleAddMember = async () => {
    const trimmedName = member.trim();
    if (!trimmedName || isProcessing) return;

    setIsProcessing(true);
    try {
      const res = await tenantApi.addLivingWithMember(tenant._id, trimmedName);
      if (res.success) {
        setTenant(prev => ({ ...prev, livingWith: res.data }));
        setMember("");
        toast.success("Member added successfully");
      } else {
        toast.error(res.message || "Failed to add member");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Server connection failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveMember = async (memberToRemove) => {
    if (isProcessing) return;

    setIsProcessing(true);
    try {
      const res = await tenantApi.removeLivingWithMember(
        tenant._id,
        memberToRemove,
      );
      if (res.success) {
        setTenant(prev => ({ ...prev, livingWith: res.data }));
        toast.success("Member removed");
      } else {
        toast.error(res.message || "Failed to remove member");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Server connection failed");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="livingWithContainer">
      <div className="surface-heading"><span><Users size={18} /></span><div><h2>Household members</h2><p>Others who share the room with this tenant.</p></div></div>

      {/* Input Group */}
      <div className="livingWithInputGroup">
        <input
          type="text"
          value={member}
          onChange={(e) => setMember(e.target.value)}
          placeholder="Enter name" aria-label="Household member name"
          disabled={isProcessing}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddMember();
          }}
        />
        <button
          onClick={handleAddMember}
          disabled={isProcessing || !member.trim()}
        >
          {isProcessing ? "Working..." : "Add"}
        </button>
      </div>

      {/* List */}
      {members.length > 0 ? (
        <div className="livingWithList">
          {members.map((m, i) => (
            <div key={`${m}-${i}`} className="livingWithItem">
              <div className="memberHeader">
                <h4>{m}</h4>
                <button
                  onClick={() => handleRemoveMember(m)}
                  disabled={isProcessing}
                  aria-label={`Remove ${m}`}
                  className="removeMemberBtn"
                >
                  &times;
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="livingWithEmpty">No members added</p>
      )}
    </div>
  );
}

export default LivingWith;
