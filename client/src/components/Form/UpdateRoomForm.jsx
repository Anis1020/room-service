import { useNavigate, useParams } from "react-router-dom";
import { categories } from "../Categories/CategoriesData";
import { useMutation, useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { useForm } from "react-hook-form";
import { DateRange } from "react-date-range";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImSpinner9 } from "react-icons/im";
import { imageUpload } from "../../api/utils";

const UpdateRoomForm = () => {
  const { id } = useParams();
  const axiosSecure = useAxiosSecure();
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [state, setState] = useState([
    {
      startDate: new Date(),
      endDate: null,
      key: "selection",
    },
  ]);
  const { register, handleSubmit } = useForm();

  const { data: room = {} } = useQuery({
    queryKey: ["room", id],
    queryFn: async () => {
      const { data } = await axiosSecure.get(`/room/${id}`);
      return data;
    },
  });
  const { mutateAsync } = useMutation({
    mutationFn: async (roomData) => {
      const { data } = await axiosSecure.patch(`/room/${id}`, roomData);
      return data;
    },
    onSuccess: () => {
      setLoading(false);
      console.log("Room updated successfully");
      toast.success("Room updated successfully!");
      navigate("/dashboard/my-listings");
    },
  });

  useEffect(() => {
    if (room?.image) {
      setPreview(room.image);
    }
  }, [room]);

  const onSubmit = async (data) => {
    setLoading(true);
    const imageFile = data.image?.[0];
    let imageUrl = room.image;
    if (imageFile) {
      imageUrl = await imageUpload(imageFile);
    }
    const updatedData = {
      ...data,
      image: imageUrl, // final image URL (old or new)
    };

    const res = await mutateAsync(updatedData);
    if (res.modifiedCount > 0) {
      toast.success("Room updated successfully!");
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-40px)] flex flex-col justify-center items-center text-gray-800 rounded-xl bg-gray-50">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 gap-10">
          <div className="space-y-1 text-sm">
            <label htmlFor="location" className="block text-gray-600">
              Location
            </label>
            <input
              className="w-full px-4 py-3 text-gray-800 border border-rose-300 focus:outline-rose-500 rounded-md "
              {...register("location")}
              id="location"
              type="text"
              defaultValue={room?.location}
              placeholder="Location"
              required
            />
          </div>
          <div className="space-y-1 text-sm">
            <label htmlFor="title" className="block text-gray-600">
              Title
            </label>
            <input
              className="w-full px-4 py-3 text-gray-800 border border-rose-300 focus:outline-rose-500 rounded-md "
              {...register("title")}
              id="title"
              type="text"
              defaultValue={room?.title}
              placeholder="Title"
              required
            />
          </div>

          <div className="space-y-1 text-sm">
            <label htmlFor="category" className="block text-gray-600">
              Category
            </label>
            <select
              required
              className="w-full px-4 py-3 border-rose-300 focus:outline-rose-500 rounded-md"
              {...register("category")}
              defaultValue={room?.category}
            >
              {categories.map((category) => (
                <option value={category.label} key={category.label}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
          {/* date range calendar */}
          <div className="space-y-1">
            <label htmlFor="location" className="block text-gray-600">
              Select Availability Range
            </label>
            <div className="flex justify-center pt-2">
              {/* Calender */}
              <DateRange
                editableDateInputs={true}
                onChange={(item) => setState([item.selection])}
                moveRangeOnFirstSelection={false}
                ranges={state}
              />
            </div>
          </div>

          <div className=" p-4 bg-white w-full  m-auto rounded-lg">
            <div className="file_upload px-5 py-3 relative border-4 border-dotted border-gray-300 rounded-lg">
              <div className="flex flex-col w-max mx-auto text-center">
                <label>
                  <input
                    className="text-sm cursor-pointer w-36 hidden"
                    type="file"
                    {...register("image")}
                    id="image"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) setPreview(URL.createObjectURL(file));
                    }}
                    accept="image/*"
                    hidden
                  />
                  {/* image preview */}
                  <div>
                    {preview && (
                      <img
                        src={preview}
                        alt="Room Preview"
                        className="w-40 h-40 object-cover rounded-md mb-2"
                      />
                    )}
                  </div>
                  <div className="bg-rose-500 text-white border border-gray-300 rounded font-semibold cursor-pointer p-1 px-3 hover:bg-rose-500">
                    {preview ? "Change Image" : "Upload Image"}
                  </div>
                </label>
              </div>
            </div>
          </div>
          <div className="flex justify-between gap-2">
            <div className="space-y-1 text-sm">
              <label htmlFor="price" className="block text-gray-600">
                Price
              </label>
              <input
                className="w-full px-4 py-3 text-gray-800 border border-rose-300 focus:outline-rose-500 rounded-md "
                {...register("price")}
                id="price"
                type="number"
                defaultValue={room?.price}
                placeholder="Price"
                required
              />
            </div>

            <div className="space-y-1 text-sm">
              <label htmlFor="guest" className="block text-gray-600">
                Total guest
              </label>
              <input
                className="w-full px-4 py-3 text-gray-800 border border-rose-300 focus:outline-rose-500 rounded-md "
                {...register("guest")}
                defaultValue={room?.guest}
                id="guest"
                type="number"
                placeholder="Total guest"
                required
              />
            </div>
          </div>

          <div className="flex justify-between gap-2">
            <div className="space-y-1 text-sm">
              <label htmlFor="bedrooms" className="block text-gray-600">
                Bedrooms
              </label>
              <input
                className="w-full px-4 py-3 text-gray-800 border border-rose-300 focus:outline-rose-500 rounded-md "
                {...register("bedrooms")}
                id="bedrooms"
                defaultValue={room?.bedrooms}
                type="number"
                placeholder="Bedrooms"
                required
              />
            </div>

            <div className="space-y-1 text-sm">
              <label htmlFor="bathrooms" className="block text-gray-600">
                Bathrooms
              </label>
              <input
                className="w-full px-4 py-3 text-gray-800 border border-rose-300 focus:outline-rose-500 rounded-md "
                {...register("bathrooms")}
                defaultValue={room?.bathrooms}
                id="bathrooms"
                type="number"
                placeholder="Bathrooms"
                required
              />
            </div>
          </div>

          <div className="space-y-1 text-sm">
            <label htmlFor="description" className="block text-gray-600">
              Description
            </label>

            <textarea
              id="description"
              className="block rounded-md focus:rose-300 w-full h-32 px-4 py-3 text-gray-800  border border-rose-300 focus:outline-rose-500 "
              {...register("description")}
              defaultValue={room?.description}
            ></textarea>
          </div>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full p-3 mt-5 text-center font-medium text-white transition duration-200 rounded shadow-md bg-rose-500"
        >
          {loading ? <ImSpinner9 className="animate-spin m-auto" /> : "Update"}
        </button>
      </form>
    </div>
  );
};

export default UpdateRoomForm;
