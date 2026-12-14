import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import fetchModel, { API_BASE_URL } from "../../lib/fetchModelData";

function UserPhotos({ photoRefresh }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);

  const [commentTexts, setCommentTexts] = useState({});
  const [commentErrors, setCommentErrors] = useState({});

  useEffect(() => {
    const loadPhotos = async () => {
      try {
        const data = await fetchModel(`/photosOfUser/${userId}`);
        setPhotos(data);
      } catch (error) {
        console.error("Error fetching photos:", error);
      }
    };
    loadPhotos();
  }, [userId, photoRefresh]);

  const handleAddComment = async (photoId) => {
    const text = commentTexts[photoId] || "";
    if (!text.trim()) {
      setCommentErrors((prev) => ({ ...prev, [photoId]: "Comment cannot be empty!" }));
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/commentsOfPhoto/${photoId}`, { comment: text });
      setCommentTexts((prev) => ({ ...prev, [photoId]: "" }));
      setCommentErrors((prev) => ({ ...prev, [photoId]: "" }));
      const updated = await fetchModel(`/photosOfUser/${userId}`);
      setPhotos(updated);
    } catch (error) {
      setCommentErrors((prev) => ({
        ...prev,
        [photoId]: error.response?.data || "Failed to add comment",
      }));
    }
  };

  return (
    <div>
      {photos.map((photo) => (
        <div
          key={photo._id}
          style={{ marginBottom: 30, borderBottom: "1px solid #ccc", paddingBottom: 15 }}
        >
          <img
            src={`${API_BASE_URL}/images/${photo.file_name}`}
            alt={photo.file_name}
            style={{ maxWidth: "100%", maxHeight: 400 }}
          />
          <h3>Date: {new Date(photo.date_time).toLocaleString()}</h3>

          {photo.comments?.length > 0 && (
            <>
              <h4>Comments:</h4>
              <ul>
                {photo.comments.map((c) => (
                  <li key={c._id}>
                    {c.user && (
                      <Link to={`/users/${c.user._id}`}>
                        <strong>{c.user.first_name} {c.user.last_name}</strong>
                      </Link>
                    )}
                    <p>{new Date(c.date_time).toLocaleString()} - {c.comment}</p>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div style={{ marginTop: 10 }}>
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentTexts[photo._id] || ""}
              onChange={(e) =>
                setCommentTexts((prev) => ({ ...prev, [photo._id]: e.target.value }))
              }
              style={{ marginRight: 8, width: 280 }}
            />
            <button type="button" onClick={() => handleAddComment(photo._id)}>
              Add Comment
            </button>
            {commentErrors[photo._id] && (
              <p style={{ color: "red" }}>{commentErrors[photo._id]}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default UserPhotos;
