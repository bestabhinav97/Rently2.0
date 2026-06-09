import { useState, useEffect } from "react";
import "./livingWith.css";
import tenantApi from "../../api/tenantApi";

function LivingWith(props) {
  const { tenant } = props;
  const [member, setMember] = useState("");
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (tenant && tenant.livingWith) {
      setMembers(tenant.livingWith);
    }
  }, [tenant]);

  const handleAddMember = async () => {
    if (!member.trim()) return;

    const res = await tenantApi.addLivingWithMember(tenant._id, member.trim());
    if (res.success) {
      setMembers(res.data);
      setMember("");
    } else {
      console.error(res.data);
    }
  };

  const handleRemoveMember = async (memberToRemove) => {
    const res = await tenantApi.removeLivingWithMember(
      tenant._id,
      memberToRemove,
    );
    if (res.success) {
      setMembers(res.data);
    } else {
      console.error(res.data);
    }
  };

  return (
    <div className="livingWithContainer">
      <h3>Living With</h3>

      {/* Input + Button */}
      <div className="livingWithInputGroup">
        <input
          type="text"
          value={member}
          onChange={(e) => setMember(e.target.value)}
          placeholder="Enter name"
        />
        <button onClick={handleAddMember}>Add</button>
      </div>

      {/* List */}
      {members.length > 0 ? (
        <div className="livingWithList">
          {members.map((m, i) => (
            <div key={i} className="livingWithItem">
              <div className="memberHeader">
                <h4>{m}</h4>
                <button onClick={() => handleRemoveMember(m)}>×</button>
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
