import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";

const MyListings = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  // const [isOpen,setIsOpen]=useState(false)
  const { data: rooms = [] } = useQuery({
    queryKey: ["myListings", user?.email],
    queryFn: async () => {
      const { data } = await axiosSecure.get(`/my-listing/${user?.email}`);

      return data;
    },
  });
  console.log(rooms);

  const { mutateAsync } = useMutation({
    mutationFn: async (id) => {
      const { data } = await axiosSecure.delete(`/myRooms/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["myListings", user?.email]);
    },
  });
  const handleDelete = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await mutateAsync(id);
        if (res.deletedCount > 0) {
          Swal.fire({
            title: "Deleted!",
            text: "Your file has been deleted.",
            icon: "success",
          });
        }
      }
    });
  };

  const handleUpdateRoom = (room) => {
    // Implement the update room functionality here
    console.log("Update room:", room);
  };
  return (
    <div className="container mx-auto px-4 sm:px-8 border-2">
      <div className="py-8">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">
          My Room Listings
        </h2>
        <div className="overflow-x-auto ">
          <table className="table w-full border-collapse  border-gray-200">
            {/* head */}
            <thead>
              <tr className="bg-gray-100">
                <th>Room Title</th>
                <th>Location</th>
                <th>Price</th>
                <th>availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* row 1 */}
              {rooms.map((room) => (
                <tr key={room._id}>
                  <td>
                    <div className="flex items-center space-x-3">
                      <div className="avatar">
                        <div className="mask mask-squircle w-12 h-12">
                          <img
                            src={room.image}
                            alt="Room"
                            className="rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <div className="font-bold">{room.title}</div>
                      </div>
                    </div>
                  </td>
                  <td>{room.location}</td>
                  <td>${room.price}/night</td>
                  <td>
                    <span className="badge badge-success">
                      {new Date(
                        room.availability.startDate
                      ).toLocaleDateString()}{" "}
                      -{" "}
                      {new Date(room.availability.endDate).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <Link
                      to={`/dashboard/updateRoom/${room._id}`}
                      onClick={() => handleUpdateRoom(room)}
                      className="btn btn-sm bg-yellow-400 p-1 rounded-xl btn-info mr-2"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(room._id)}
                      className="btn btn-sm bg-red-400 p-1 rounded-xl btn-error"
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
  );
};

export default MyListings;
