// src/hooks/useRooms.js
import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "./useAxiosPublic";

const useRooms = (category) => {
  const axiosPublic = useAxiosPublic();

  const {
    data: rooms = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["rooms", category],
    queryFn: async () => {
      const { data } = await axiosPublic.get(
        category ? `/rooms?category=${category}` : "/rooms"
      );
      return data;
    },
  });

  return { rooms, isLoading, isError, refetch };
};

export default useRooms;
