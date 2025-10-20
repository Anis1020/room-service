import { useMutation } from "@tanstack/react-query";
import useRooms from "../../../hooks/useRooms";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const AllRooms = () => {
  const axiosSecure = useAxiosSecure();
  const { rooms, isLoading, refetch } = useRooms(); // no category → fetch all rooms

  const { mutateAsync } = useMutation({
    mutationFn: async (id) => {
      const { data } = await axiosSecure.delete(`/myRooms/${id}`);
      return data;
    },
    onSuccess: () => {
      refetch();
    },
  });
  const handleDelete = async (id) => {
    const res = await mutateAsync(id);
    if (res.deletedCount > 0) {
      alert("room is deleted successfully");
    }
  };
  if (isLoading) return <p>Loading...</p>;
  return (
    <div>
      <div className="container mx-auto px-4 sm:px-8">
        <div className="py-8">
          <h2 className="text-2xl font-semibold">
            Total Rooms: {rooms.length}
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full leading-normal">
              <thead>
                <tr>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left">
                    Room Image
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left">
                    Price
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left">
                    Host
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left">
                    Email
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room) => (
                  <tr key={room._id}>
                    <td className="px-5 py-5 border-b border-gray-200">
                      <img
                        src={room.image}
                        alt={room.title}
                        className="h-16 w-16 object-cover rounded"
                      />
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200">
                      ${room.price}
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200">
                      {room.host?.name}
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200">
                      {room.host?.email}
                    </td>
                    <td className="px-5 py-5 border-b border-gray-200">
                      <button
                        onClick={() => handleDelete(room._id)}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllRooms;
