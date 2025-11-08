import React from "react";

export default function CommunityCard({ community }) {
  return (
    <div className="community-card">
      <img
        src={community.image}
        alt={community.name}
        className="community-img"
      />
      <div className="community-info">
        <h3>{community.name}</h3>
        <p>{community.members} members</p>
        <button className="join-btn">Join Community</button>
      </div>
    </div>
  );
}
