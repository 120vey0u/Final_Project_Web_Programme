import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await fetchModel(`/user/${userId}`);
        setUserData(data);
      } catch (error) {
        setUserData(null);
      }
    };
    loadUser();
  }, [userId]);

  if (!userData) return <p>Loading...</p>;

  return (
    <div>
      <h1>{userData.first_name} {userData.last_name}</h1>
      <h2>Location: {userData.location}</h2>
      <h2>Description: {userData.description}</h2>
      <h2>Occupation: {userData.occupation}</h2>
      <Link to={`/photos/${userId}`}>
        <p>Photos of {userData.first_name} {userData.last_name}</p>
      </Link>
    </div>
  );
}

export default UserDetail;
