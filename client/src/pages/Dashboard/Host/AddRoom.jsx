import { useState } from "react";
import AddRoomForm from "../../../components/Form/AddRoomForm";
import { FormProvider, useForm } from "react-hook-form";
import useAuth from "../../../hooks/useAuth";
import { imageUpload } from "../../../api/utils";
import { Helmet } from "react-helmet-async";
import { useMutation } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const AddRoom = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const axiosSecure = useAxiosSecure();
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const navigate = useNavigate();
  const [date, setDate] = useState({
    startDate: new Date(),
    endDate: null,
    key: "selection",
  });
  const methods = useForm(); // contains register, handleSubmit, etc.

  const { mutateAsync } = useMutation({
    mutationFn: async (roomData) => {
      const { data } = await axiosSecure.post("/room", roomData);
      return data;
    },
    onSuccess: () => {
      setLoading(false);
      navigate("/dashboard/my-listings");
    },
  });

  // Handle image preview
  const handleImageChange = (file) => {
    if (file) {
      const shortName =
        file.name.length > 20
          ? file.name.substring(0, 10) + "..." + file.name.slice(-7)
          : file.name;

      setFileName(shortName);
      setPreview(URL.createObjectURL(file));
    } else {
      setFileName("");
      setPreview(null);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    const file = data.image[0];
    try {
      const roomImg = await imageUpload(file);

      const roomData = {
        ...data,
        image: roomImg,
        availability: {
          startDate: date.startDate,
          endDate: date.endDate,
        },
        host: {
          name: user?.displayName,
          email: user?.email,
          useImage: user?.photoURL,
        },
      };
      const res = await mutateAsync(roomData);

      if (res.insertedId) {
        setLoading(false);
        swal.fire({
          position: "top-end",
          icon: "success",
          title: "Room added successfully!",
          showConfirmButton: false,
          timer: 1500,
        });
        methods.reset();
        setPreview(null);
        setFileName("");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDateChange = (item) => {
    setDate(item.selection);
  };
  return (
    <div>
      <Helmet>
        <title>Add Room - Dashboard</title>
      </Helmet>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <AddRoomForm
            date={date}
            handleDateChange={handleDateChange}
            handleImageChange={handleImageChange}
            preview={preview}
            imageName={fileName}
            loading={loading}
          />
        </form>
      </FormProvider>
    </div>
  );
};

export default AddRoom;
