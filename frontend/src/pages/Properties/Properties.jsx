import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Properties.css";
import houseApi from "../../api/houseApi";
import Modal from "../../components/global/Modal";
import { toast } from "react-toastify";
import HouseList from "../../components/home/HouseList";

function Properties() {
  const [houses, setHouses] = useState([]);
  const { houseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [houseName, setHouseName] = useState("");
  const [houseAddress, setHouseAddress] = useState("");
  const [houseType, setHouseType] = useState("");
  const [showHelp, setShowHelp] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    async function getHouses() {
      try {
        const res = await houseApi.getHouse();
        if (res.success) { setHouses(res.data); setError(""); }
        else setError(res.message);
      } catch (error) {
        setError(error.message);
      } finally { setLoading(false); }
    }
    getHouses();
  }, [attempt]);

  const deleteHouse = (houseId) =>
    setHouses((prev) => prev.filter((h) => h._id !== houseId));

  const editHouseField = (houseId, field, value) =>
    setHouses((prev) =>
      prev.map((h) => (h._id === houseId ? { ...h, [field]: value } : h)),
    );

  const filteredAndSortedHouses = [...houses]
    .filter((h) => {
      const matchesSearch =
        h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.address?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "all" || h.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return (a.name || "").localeCompare(b.name || "");
        case "address":
          return (a.address || "").localeCompare(b.address || "");
        case "type":
          return (a.type || "").localeCompare(b.type || "");
        case "rooms":
          return (b.rooms || 0) - (a.rooms || 0);
        default:
          return 0;
      }
    });

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    if (!houseName.trim() || !houseAddress.trim() || !houseType) { toast.error("Complete all property details"); return; }
    setBusy(true);
    try {
      const res = await houseApi.addNewHouse({
        houseName,
        houseAddress,
        houseType,
      });
      if (res.success) {
        toast.success("Property added successfully!");
        setHouses((prev) => [...prev, res.data]);
        setHouseName("");
        setHouseAddress("");
        setHouseType("");
        setIsModalOpen(false);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally { setBusy(false); }
  }

  const totalRooms = houses.reduce((sum, h) => sum + (h.rooms || 0), 0);
  const totalTenants = houses.reduce((sum, h) => sum + (h.tenantCount || 0), 0);

  return (
    <div className="properties-container">
      {/* ── Page Header ── */}
      <div className="properties-page-header">
        <div className="properties-header-left">
          <h1>Your Properties</h1>
          <p className="properties-subtitle">
            Your portfolio at a glance. Open a property to manage rooms and records.
          </p>
        </div>

        <div className="properties-header-right">
          <div className="stat-pill">
            <span className="stat-pill-number">{houses.length}</span>
            <span className="stat-pill-label">Properties</span>
          </div>
          <div className="stat-pill">
            <span className="stat-pill-number">{totalRooms}</span>
            <span className="stat-pill-label">Total Rooms</span>
          </div>
          <div className="stat-pill">
            <span className="stat-pill-number">{totalTenants}</span>
            <span className="stat-pill-label">Occupied</span>
          </div>
          {/* LEAVE AS IS: add-property-btn is already a perfect match for our tour hook! */}
          <button
            className="add-property-btn"
            onClick={() => setIsModalOpen(true)}
          >
            <span aria-hidden="true" className="add-property-btn-icon">+</span>
            Add Property
          </button>
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <div className="properties-filter-bar">
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 20 20" fill="none">
            <circle
              cx="8.5"
              cy="8.5"
              r="5.5"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M13 13l3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="text"
            placeholder="Search by name or address…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input" aria-label="Search properties"
          />
        </div>

        <select
          aria-label="Filter properties by type" value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Types</option>
          <option value="house">House</option>
          <option value="apartment">Apartment</option>
        </select>

        <select
          aria-label="Sort properties" value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="name">Sort: Name</option>
          <option value="address">Sort: Address</option>
          <option value="type">Sort: Type</option>
          <option value="rooms">Sort: Rooms</option>
        </select>
      </div>

      {/* ── House List ── */}
      {!loading && !error && houses.length > 0 && <p className="properties-results" role="status">Showing {filteredAndSortedHouses.length} of {houses.length} {houses.length === 1 ? "property" : "properties"}</p>}
      {loading && <p role="status">Loading properties...</p>}
      {error && <p role="alert">{error} <button onClick={() => setAttempt(a => a + 1)}>Retry</button></p>}
      {!loading && !error && filteredAndSortedHouses.length === 0 && <p className="empty-state-text">{houses.length ? "No properties match your filters." : "Add your first property to get started."}</p>}
      {houseId && !loading && !error && !houses.some(house => house._id === houseId) && <p role="alert">Property not found. <Link to="/properties">All properties</Link></p>}
      {houses.length > 0 && <HouseList
        houses={houseId ? houses.filter(h => h._id === houseId || filteredAndSortedHouses.includes(h)) : filteredAndSortedHouses}
        deleteHouse={deleteHouse}
        editHouseField={editHouseField}
      />}

      {/* ── Add Property Modal ── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Property"
      >
        <div className="add-property-modal">
          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="houseName">Property Name</label>
              <input
                type="text"
                id="houseName"
                placeholder="e.g. Sunset Apartments"
                value={houseName}
                onChange={(e) => setHouseName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="houseAddress">Address</label>
              <input
                type="text"
                id="houseAddress"
                placeholder="e.g. 12 Main Street"
                value={houseAddress}
                onChange={(e) => setHouseAddress(e.target.value)}
              />
            </div>

            <div className="form-field">
              <div className="label-row">
                <label>Property Type</label>
                <span
                  className="help-icon"
                  onMouseEnter={() => setShowHelp(true)}
                  onMouseLeave={() => setShowHelp(false)}
                >
                  ?
                  {showHelp && (
                    <div className="help-tooltip">
                      Apartments can have multiple rooms. Houses can only have
                      one room.
                    </div>
                  )}
                </span>
              </div>

              <div className="radio-group">
                <label
                  className={`radio-option ${houseType === "apartment" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="houseType"
                    value="apartment"
                    checked={houseType === "apartment"}
                    onChange={(e) => setHouseType(e.target.value)}
                  />
                  <span>Apartment</span>
                </label>

                <label
                  className={`radio-option ${houseType === "house" ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="houseType"
                    value="house"
                    checked={houseType === "house"}
                    onChange={(e) => setHouseType(e.target.value)}
                  />
                  <span>House</span>
                </label>
              </div>
            </div>

            <button type="submit" className="modal-submit-btn" disabled={busy}>
              Add Property
            </button>
          </form>
        </div>
      </Modal>
    </div>
  );
}

export default Properties;
