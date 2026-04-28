import api from "@/app/api/api";
import toast from "react-hot-toast";

export const reviewService = {
  fetchProfessorReviewsById: async (id) => {
    try {
      const { data, status } = await api.get(`/profiles/${id}/reviews`);
      if (status === 200) {
        return data;
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  fetchTopReviews: async () => {
    try {
      const { data, status } = await api.get(`/reviews/top`);
      if (status === 200) {
        return data;
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  },

  createProfessorReview: async (profId, parentId, title, description, rate) => {
    try {
      const payload = { parent_id: parentId, title, description, rate };
      const { data, status } = await api.post(`/profiles/${profId}/reviews`, payload);
      if (status === 201) {
        return { success: true, data };
      }
      return { success: false, error: "Unexpected status" };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  },
};
