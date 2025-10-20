import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import UserDataRow from "../../../components/TableRows/UserDataRow";
import Swal from "sweetalert2";
import { useState } from "react";

const AllUsers = () => {
  const [isOpen, setIsOpen] = useState(false);
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { data: users = [] } = useQuery({
    queryKey: ["allUsers"],
    queryFn: async () => {
      const { data } = await axiosSecure("/users");
      return data;
    },
  });
  const { mutateAsync } = useMutation({
    mutationFn: async (id) => {
      const { data } = await axiosSecure.delete(`/user/${id}`);
      return data;
    },
    onSuccess: () => {
      // Refetch users after deletion
      queryClient.invalidateQueries(["allUsers"]);
    },
  });
  const { mutateAsync: userUpdate } = useMutation({
    mutationFn: async (user) => {
      const { data } = await axiosSecure.put(`/user/${user._id}`, user);
      return data;
    },
    onSuccess: () => {
      // Refetch users after update
      queryClient.invalidateQueries(["allUsers"]);
    },
  });
  const handleDeleteUser = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, keep it",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await mutateAsync(id);
        if (res) {
          Swal.fire({
            title: "Deleted!",
            text: "User has been deleted.",
            icon: "success",
          });
        }
      }
    });
  };
  const handleUserUpdate = async (user) => {
    // Implement the update user functionality here
    console.log("Update user:", user);
  };
  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4">All Users</h1>

      <div className="overflow-x-auto">
        <table className="table w-full table-zebra">
          <thead>
            <tr>
              <th className="whitespace-nowrap">Name</th>
              <th className="whitespace-nowrap">Email</th>
              <th className="whitespace-nowrap">Role</th>
              <th className="whitespace-nowrap">Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="border-2 w-full">
            {users.map((user) => (
              <UserDataRow
                key={user._id}
                user={user}
                handleDeleteUser={handleDeleteUser}
                handleUserUpdate={handleUserUpdate}
                setIsOpen={setIsOpen}
                isOpen={isOpen}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllUsers;
