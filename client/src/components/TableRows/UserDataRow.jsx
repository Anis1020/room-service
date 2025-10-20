import PropTypes from "prop-types";
import UpdateUserModal from "../Modal/UpdateUserModal";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";

const UserDataRow = ({ user, handleDeleteUser }) => {
  const { user: loggedInUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const { mutateAsync: userUpdate } = useMutation({
    mutationFn: async (userData) => {
      const { data } = await axiosSecure.patch(
        `/user/update/${user?.email}`,
        userData
      );
      return data;
    },
    onSuccess: () => {
      // Refetch users after update
      queryClient.invalidateQueries(["allUsers"]);
      toast.success("User role updated successfully");
    },
  });

  const modalHandler = async (selected) => {
    if (loggedInUser.email === user?.email) {
      toast.error("You cannot change your own role");
      setIsOpen(false);
      return;
    }
    console.log("user wll be update", selected);
    const userData = {
      role: selected,
      status: "verified",
    };
    try {
      const res = await userUpdate(userData);
      if (res) {
        setIsOpen(false);
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <tr className="">
      <td className="text-center px-5 py-5 border-b border-gray-200 bg-white text-sm">
        <p className="text-gray-900 whitespace-no-wrap">{user?.name}</p>
      </td>
      <td className="text-center px-5 py-5 border-b border-gray-200 bg-white text-sm">
        <p className="text-gray-900 whitespace-no-wrap">{user?.email}</p>
      </td>
      <td className="text-center px-5 py-5 border-b border-gray-200 bg-white text-sm">
        <p className="text-gray-900 whitespace-no-wrap">{user?.role}</p>
      </td>
      <td className="text-center px-5 py-5 border-b border-gray-200 bg-white text-sm">
        {user?.status ? (
          <p
            className={`${
              user.status === "Verified" ? "text-green-500" : "text-yellow-500"
            } whitespace-no-wrap`}
          >
            {user.status}
          </p>
        ) : (
          <p className="text-red-500 whitespace-no-wrap">Unavailable</p>
        )}
      </td>

      <td className=" py-5 flex justify-end gap-3  border-b border-gray-200 bg-white text-sm">
        <button
          onClick={() => setIsOpen(true)}
          className="relative cursor-pointer inline-block  py-1 font-semibold text-green-900 leading-tight"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-green-200 opacity-50 rounded-full"
          ></span>
          <span className="relative">Update Role</span>
        </button>
        {/* Update User Modal */}
        <UpdateUserModal
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          user={user}
          modalHandler={modalHandler}
        />
        <button
          onClick={() => handleDeleteUser(user._id)}
          className="btn bg-red-400 rounded-2xl"
        >
          Delete
        </button>
      </td>
    </tr>
  );
};

UserDataRow.propTypes = {
  user: PropTypes.object,
  refetch: PropTypes.func,
  handleDeleteUser: PropTypes.func,
  handleUserUpdate: PropTypes.func,
  setIsOpen: PropTypes.func,
  isOpen: PropTypes.bool,
};

export default UserDataRow;
