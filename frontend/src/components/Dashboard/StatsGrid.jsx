import React, { useMemo } from "react";
import { formatCurrency } from "../../utils/currency";

function StatCard({ icon, number, label, subText, wide }) {
  return (
    <div className={`stat-card ${wide ? "stat-card-wide" : ""}`}>
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-body">
        <div className="stat-card-number">{number}</div>
        <div className="stat-card-label">{label}</div>
        {subText && <div className="stat-card-sub">{subText}</div>}
      </div>
    </div>
  );
}

function StatsGrid({ housesCount, rooms, tenantsCount, rentStats, currency }) {
  const {
    totalRooms,
    occupiedRooms,
    vacantRooms,
    occupancyRate,
    totalPotentialRent,
    occupiedRentValue,
  } = useMemo(() => {
    const totalRooms = rooms.length;

    const occupiedRooms = rooms.filter(
      (room) => room.roomStatus === "occupied",
    ).length;

    const vacantRooms = rooms.filter(
      (room) => room.roomStatus === "vacant",
    ).length;

    const totalPotentialRent = rooms.reduce(
      (sum, room) => sum + (room.roomRent || 0),
      0,
    );

    const occupiedRentValue = rooms
      .filter((room) => room.roomStatus === "occupied")
      .reduce((sum, room) => sum + (room.roomRent || 0), 0);

    const occupancyRate =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    return {
      totalRooms,
      occupiedRooms,
      vacantRooms,
      occupancyRate,
      totalPotentialRent,
      occupiedRentValue,
    };
  }, [rooms]);

  const collectionRate = useMemo(
    () =>
      rentStats?.totalRent > 0
        ? Math.round((rentStats.totalPaid / rentStats.totalRent) * 100)
        : 0,
    [rentStats],
  );

  return (
    <div className="stats-grid">
      <StatCard
        icon={<span className="stat-icon-purple">🏡</span>}
        number={housesCount}
        label="Properties"
      />

      <StatCard
        icon={<span className="stat-icon-cyan">🔲</span>}
        number={totalRooms}
        label="Total Rooms"
        subText={`${vacantRooms} vacant`}
      />

      <StatCard
        icon={<span className="stat-icon-green">👥</span>}
        number={tenantsCount}
        label="Tenants"
        subText={`${occupiedRooms} rooms occupied`}
      />

      <StatCard
        icon={<span className="stat-icon-orange">📅</span>}
        number={`${occupancyRate}%`}
        label="Occupancy"
        subText={`${occupiedRooms} of ${totalRooms} rooms`}
      />

      <StatCard
        wide
        icon={<span className="stat-icon-purple">💵</span>}
        number={`${collectionRate}%`}
        label="Collection Rate"
        subText={`${formatCurrency(
          rentStats?.totalPaid,
          currency,
        )} of ${formatCurrency(rentStats?.totalRent, currency)}`}
      />

      <StatCard
        wide
        icon={<span className="stat-icon-cyan">📊</span>}
        number={formatCurrency(occupiedRentValue, currency)}
        label="Monthly Rent Value"
        subText={`${formatCurrency(
          totalPotentialRent,
          currency,
        )} potential (${totalRooms} rooms)`}
      />
    </div>
  );
}

export default React.memo(StatsGrid);
