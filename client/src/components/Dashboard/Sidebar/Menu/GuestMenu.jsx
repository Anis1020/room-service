import { BsFingerprint } from "react-icons/bs";
import { GrUserAdmin } from "react-icons/gr";
import MenuItem from ".//MenuItem";
import useRole from "../../../../hooks/useRole";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";
import toast from "react-hot-toast";
import { useState } from "react";
import useAuth from "../../../../hooks/useAuth";
import HostRequestModal from "../../../Modal/HostRequestModal";

const GuestMenu = () => {
  const { user } = useAuth();
  const [userRole] = useRole();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const axiosSecure = useAxiosSecure();

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleHostRequest = async () => {
    closeModal();
    try {
      const userData = {
        name: user.displayName,
        email: user.email,
        role: "guest",
        status: "requested",
      };
      const { data } = await axiosSecure.put(`/user`, userData);
      if (data.modifyCount > 0) {
        toast.success("Host request submitted successfully!");
      } else {
        toast.success("Please wait for admin approval.");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <MenuItem
        icon={BsFingerprint}
        label="My Bookings"
        address="my-bookings"
      />

      {userRole === "guest" && (
        <div
          onClick={() => setIsModalOpen(true)}
          className="flex items-center px-4 py-2 mt-5  transition-colors duration-300 transform text-gray-600  hover:bg-gray-300   hover:text-gray-700 cursor-pointer"
        >
          <GrUserAdmin className="w-5 h-5" />

          <span className="mx-4 font-medium">Become A Host</span>
        </div>
      )}
      <HostRequestModal
        isOpen={isModalOpen}
        closeModal={closeModal}
        handleHostRequest={handleHostRequest}
      />
    </>
  );
};

export default GuestMenu;
